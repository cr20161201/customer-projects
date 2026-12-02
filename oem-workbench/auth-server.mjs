import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, isAbsolute, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';
import { betterAuth } from 'better-auth';
import { getMigrations } from 'better-auth/db/migration';
import { fromNodeHeaders, toNodeHandler } from 'better-auth/node';
import { organization } from 'better-auth/plugins';

const { BETTER_AUTH_SECRET, BETTER_AUTH_URL, WORKBENCH_DB } = process.env;
if (!BETTER_AUTH_SECRET || BETTER_AUTH_SECRET.length < 32 || !BETTER_AUTH_URL) {
  throw new Error('Set BETTER_AUTH_SECRET (at least 32 characters) and BETTER_AUTH_URL.');
}
const baseURL = new URL(BETTER_AUTH_URL);
const root = fileURLToPath(new URL('.', import.meta.url));
if (!WORKBENCH_DB || !isAbsolute(WORKBENCH_DB) || resolve(WORKBENCH_DB).startsWith(root)) {
  throw new Error('Set WORKBENCH_DB to an absolute path outside the workbench web directory.');
}
const database = new DatabaseSync(WORKBENCH_DB);
database.exec('PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;');
const organizationSlug = 'aopin';
const initialQuoteRoles = ['老板', '老板娘', '主管', '财务', '设计师'];
const auth = betterAuth({
  database, secret: BETTER_AUTH_SECRET, baseURL: baseURL.origin,
  emailAndPassword: { enabled: true },
  plugins: [organization({ allowUserToCreateOrganization: false })]
});
const migrations = await getMigrations(auth.options);
await migrations.runMigrations();
database.exec(`
  CREATE TABLE IF NOT EXISTS workbench_employee (user_id TEXT PRIMARY KEY, business_roles TEXT NOT NULL);
  CREATE TABLE IF NOT EXISTS workbench_settings (id INTEGER PRIMARY KEY CHECK (id = 1), quote_roles TEXT NOT NULL);
`);

const findOrganization = () => database.prepare('SELECT id FROM organization WHERE slug = ?').get(organizationSlug);
const getQuoteRoles = () => {
  const settings = database.prepare('SELECT quote_roles FROM workbench_settings WHERE id = 1').get();
  return settings ? JSON.parse(settings.quote_roles) : initialQuoteRoles;
};
const isAdministrator = role => role.split(',').some(value => ['owner', 'admin'].includes(value));
const getMembers = () => database.prepare(`
  SELECT user.id, user.name, member.role, business_roles FROM member
  JOIN user ON user.id = member.userId
  JOIN organization ON organization.id = member.organizationId
  JOIN workbench_employee ON workbench_employee.user_id = user.id
  WHERE organization.slug = ? ORDER BY user.name
`).all(organizationSlug).map(row => ({
  id: row.id, name: row.name, administrator: isAdministrator(row.role), businessRoles: JSON.parse(row.business_roles)
}));
const [command, email, name, accountRole, ...businessRoles] = process.argv.slice(2);
if (command === 'add-account') {
  const org = findOrganization();
  if (!email || !name || !['owner', 'admin', 'member'].includes(accountRole)
    || (!org && accountRole !== 'owner') || (org && accountRole === 'owner')) {
    throw new Error('Use add-account EMAIL NAME owner|admin|member [BUSINESS_ROLE ...]. Create the owner first.');
  }
  if (database.prepare('SELECT id FROM user WHERE name = ?').get(name)) throw new Error('Employee display name already exists.');
  const password = (await new Promise((resolvePassword, reject) => {
    let input = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', chunk => { input += chunk; });
    process.stdin.on('end', () => resolvePassword(input.trimEnd()));
    process.stdin.on('error', reject);
  }));
  if (password.length < 12) throw new Error('Provide a password of at least 12 characters on stdin.');
  const { user } = await auth.api.signUpEmail({ body: { email, password, name } });
  if (org) await auth.api.addMember({ body: { organizationId: org.id, userId: user.id, role: accountRole } });
  else await auth.api.createOrganization({ body: { name: '奥拼服饰', slug: organizationSlug, userId: user.id } });
  database.prepare('INSERT INTO workbench_employee VALUES (?, ?)').run(user.id, JSON.stringify([...new Set(businessRoles)]));
  process.stdout.write('Account created.\n');
} else {
  const authHandler = toNodeHandler(auth);
  const sourceFiles = new Set(['index.html', 'app.js', 'combobox.js', 'customer-initials.js', 'development-docs.js', 'global-agent.js', 'styles.css', 'signin.html', 'signin.js']);
  const authRoutes = new Set(['/api/auth/sign-in/email', '/api/auth/sign-out', '/api/auth/get-session']);
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2' };
  const send = (res, status, body, type = 'application/json') => {
    res.writeHead(status, { 'Content-Type': type + '; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' });
    res.end(type === 'application/json' ? JSON.stringify(body) : body);
  };
  const server = createServer(async (req, res) => {
    try {
      const path = new URL(req.url, baseURL).pathname;
      if (authRoutes.has(path)) return await authHandler(req, res);
      const publicFiles = new Set(['/signin.html', '/signin.js', '/styles.css']);
      const session = publicFiles.has(path) ? null : await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
      const actor = session && database.prepare(`
        SELECT member.role, business_roles FROM member
        JOIN organization ON organization.id = member.organizationId
        JOIN workbench_employee ON workbench_employee.user_id = member.userId
        WHERE organization.slug = ? AND member.userId = ?
      `).get(organizationSlug, session.user.id);
      if (path === '/api/workbench/access' && req.method === 'PUT') {
        if (!actor) return send(res, 401, { error: '请重新登录。' });
        if (!isAdministrator(actor.role)) return send(res, 403, { error: '只有管理员可以修改报价权限。' });
        if (req.headers.origin !== baseURL.origin || !req.headers['content-type']?.startsWith('application/json')) return send(res, 403, { error: '请求来源无效。' });
        let body = '';
        for await (const chunk of req) {
          body += chunk;
          if (body.length > 8192) return send(res, 413, { error: '请求过大。' });
        }
        let update;
        try { update = JSON.parse(body); } catch { return send(res, 400, { error: '请求无效。' }); }
        const { position, granted } = update || {};
        if (typeof position !== 'string' || !position.trim() || position.length > 80 || typeof granted !== 'boolean') {
          return send(res, 400, { error: '权限设置无效。' });
        }
        const roles = new Set(getQuoteRoles());
        if (granted) roles.add(position);
        else roles.delete(position);
        const quoteRoles = [...roles];
        database.prepare('INSERT INTO workbench_settings VALUES (1, ?) ON CONFLICT(id) DO UPDATE SET quote_roles=excluded.quote_roles').run(JSON.stringify(quoteRoles));
        return send(res, 200, { quoteRoles });
      }
      if (req.method !== 'GET') return send(res, 405, { error: '方法不支持。' });
      if ((path === '/auth-context.js' || path === '/api/workbench/access') && actor) {
        const account = {
          id: session.user.id, name: session.user.name, businessRoles: JSON.parse(actor.business_roles),
          administrator: isAdministrator(actor.role), quoteRoles: getQuoteRoles(), members: getMembers()
        };
        if (path === '/api/workbench/access') return send(res, 200, account);
        return send(res, 200, 'window.workbenchAccount = ' + JSON.stringify(account) + ';', 'text/javascript');
      }
      if (!publicFiles.has(path) && !actor) {
        if (path === '/' || path === '/index.html') {
          res.writeHead(303, { Location: '/signin.html', 'Cache-Control': 'no-store' });
          return res.end();
        }
        return send(res, 401, { error: '请先登录。' });
      }
      const file = path === '/' ? 'index.html' : decodeURIComponent(path.slice(1));
      const absolutePath = resolve(root, file);
      if (!absolutePath.startsWith(root + (root.endsWith(sep) ? '' : sep))
        || (!sourceFiles.has(file) && !/^(images|fonts|icons)\//.test(file))
        || !types[extname(file)]) return send(res, 404, { error: '找不到页面。' });
      const data = await readFile(absolutePath).catch(error => {
        if (error.code !== 'ENOENT' && error.code !== 'EISDIR') throw error;
        return null;
      });
      if (!data) return send(res, 404, { error: '找不到页面。' });
      return send(res, 200, data, types[extname(file)]);
    } catch (error) {
      console.error(error);
      if (!res.headersSent) send(res, 500, { error: '工作台请求失败。' });
      else res.end();
    }
  });
  const port = Number(process.env.PORT || baseURL.port || (baseURL.protocol === 'https:' ? 443 : 80));
  server.listen(port, process.env.WORKBENCH_HOST || '127.0.0.1', () => console.log(`Workbench listening on port ${port}`));
}
