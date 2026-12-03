export const defaultNodes = [
  ['review', '审核', 'order', '审核员'],
  ['production', '生产', 'factory', '生产跟单员'],
  ['quality', '质检', 'factory', '质检员'],
  ['shipping', '发货', 'order', '发货员'],
].map(([id, name, scope, role]) => ({ id, name, scope, roles: [role], people: [], notify: false }));

export const demoRoles = [
  { name: '系统管理员', permissions: ['all'], description: '全部权限' },
  { name: '录单员', permissions: ['orders'] },
  { name: '审核员', permissions: ['orders'] },
  { name: '生产跟单员', permissions: ['orders', 'progress'] },
  { name: '质检员', permissions: ['quality', 'progress'] },
  { name: '发货员', permissions: ['shipping'] },
];

export const nodeMenu = { review: 'orders', production: 'progress', quality: 'quality', shipping: 'shipping' };
export const nodeKey = (node, factoryId) => node.scope === 'factory' ? node.id + ':' + factoryId : node.id;
export const nodeStatus = (order, node, factoryId) => order.states[nodeKey(node, factoryId)]?.status || '未开始';
export const fieldId = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
export const timestamp = () => new Date().toISOString();
export const displayTime = (value) => value ? new Date(value).toLocaleString('zh-CN', { hour12: false, timeZone: 'Asia/Shanghai' }) : '—';

function noticeContents(items, factoryId) {
  return items.filter((item) => item.factoryId === factoryId)
    .map(({ materialId, color, qty, unit, code, material }) => JSON.stringify([materialId, color, Number(qty), unit, code, material]))
    .sort().join('\n');
}

export function factoriesOf(items, previous = [], previousItems = []) {
  return [...new Map(items.map((item) => [item.factoryId, item.factory])).entries()].map(([factoryId, name]) => {
    const factory = previous.find((row) => row.factoryId === factoryId);
    if (!factory) return { id: fieldId(), factoryId, name };
    if (noticeContents(items, factoryId) === noticeContents(previousItems, factoryId)) return factory;
    return { ...factory, noticeId: fieldId() };
  });
}

export function lookupProductionNotice(orders, input) {
  const [orderId, noticeId, extra] = input.trim().replace(/^ORDER:/, '').split('/');
  const order = orders.find((row) => row.id === orderId);
  if (!order || extra !== undefined) return { error: '未找到该订单，请检查单号。' };
  if (noticeId === undefined) return { orderId };
  const factory = order.factoryOrders.find((row) => (row.noticeId ?? row.id) === noticeId);
  return factory ? { orderId, factoryId: factory.id } : { error: '该生产通知单已失效，请使用最新版本' };
}

export function makeOrder(fields, config, actor, previous) {
  return {
    id: 'ORD-' + fieldId().slice(0, 8).toUpperCase(), createdAt: timestamp(),
    flow: structuredClone(config), states: {}, inspections: {}, shareId: fieldId(), creatorId: actor.id,
    ...previous, ...fields, factoryOrders: factoriesOf(fields.items, previous?.factoryOrders, previous?.items),
  };
}

function related(order, node, peer, factoryId) {
  if (peer.scope === 'order') return [null];
  if (node.scope === 'factory') return [factoryId];
  return order.factoryOrders.map((factory) => factory.id);
}

export function canStart(order, node, factoryId) {
  if (order.closed || order.finished) return false;
  const index = order.flow.findIndex((item) => item.id === node.id);
  if (index < 0) return false;
  const previous = order.flow[index - 1];
  return previous
    ? related(order, node, previous, factoryId).every((id) => nodeStatus(order, previous, id) === '已完成')
    : true;
}

export function canReset(order, node, factoryId) {
  if (order.closed || order.finished) return false;
  const next = order.flow[order.flow.findIndex((item) => item.id === node.id) + 1];
  return !next || related(order, node, next, factoryId).every((id) => nodeStatus(order, next, id) === '未开始');
}

export function completed(order, node) {
  return node.scope === 'factory'
    ? order.factoryOrders.every((factory) => nodeStatus(order, node, factory.id) === '已完成')
    : nodeStatus(order, node) === '已完成';
}

export function canOperate(data, actor, node) {
  const perms = data.roles.find((role) => role.name === actor.role)?.permissions || [];
  return actor.status === '在职' && (perms.includes('all') ||
    (perms.includes(nodeMenu[node.id] || 'progress') && (node.roles.includes(actor.role) || node.people.includes(actor.id))));
}
