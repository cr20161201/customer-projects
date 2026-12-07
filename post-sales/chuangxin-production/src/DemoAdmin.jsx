import { useState } from 'react';
import { displayTime, fieldId } from './demoFlow';

export const menuNames = {
  orders: '订单管理', progress: '进度登记', quality: '质检管理', shipping: '发货管理',
  nodes: '节点配置', materials: '针织面料', customers: '客户管理', suppliers: '供应商管理',
  factories: '工厂管理', employees: '员工管理', roles: '角色与权限', logs: '日志管理', messages: '消息',
};

export function FlowConfig({ nodes, data, update, log }) {
  const [name, setName] = useState('');
  function save(next) { update('nodes', next); log('修改流程配置', '当前流程'); }
  function move(index, by) {
    const next = [...nodes];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    save(next);
  }
  return <section className="cx-panel cx-flow-config"><h1>节点配置</h1><p>当前配置用于新订单，已有订单沿用创建时的节点。</p>
    <p><strong>开始</strong></p>{nodes.map((node, index) => <article className="cx-node cx-config-node" key={node.id}><span className="cx-node-number">{String(index + 1).padStart(2, '0')}</span>
      <div className="cx-heading"><input aria-label="节点名称" defaultValue={node.name} onBlur={(e) => { if (e.target.value.trim() && e.target.value.trim() !== node.name) save(nodes.map((item) => item.id === node.id ? { ...item, name: e.target.value.trim() } : item)); }} />
        <div className="cx-actions"><button disabled={!index} onClick={() => move(index, -1)}>上移</button><button disabled={index === nodes.length - 1} onClick={() => move(index, 1)}>下移</button><button className="cx-danger" onClick={() => save(nodes.filter((row) => row.id !== node.id))}>删除</button></div></div>
      <details className="cx-node-settings"><summary><span>{node.roles.join('、') || '未配置角色'}</span><span>{node.people.length ? node.people.length + ' 位指定人员' : '未指定人员'}</span><span>{node.notify ? '消息已开启' : '消息关闭'}</span><b><span className="cx-settings-closed">配置授权</span><span className="cx-settings-open">收起授权</span><span className="cx-settings-chevron" aria-hidden="true">⌄</span></b></summary><div className="cx-grid">
        <label>角色<select multiple value={node.roles.filter((name) => data.roles.some((role) => role.name === name))} onChange={(e) => save(nodes.map((item) => item.id === node.id ? { ...item, roles: [...e.target.selectedOptions].map((o) => o.value) } : item))}>{data.roles.filter((role) => role.name !== '系统管理员').map((role) => <option key={role.name}>{role.name}</option>)}</select></label>
        <label>人员<select multiple value={node.people} onChange={(e) => save(nodes.map((item) => item.id === node.id ? { ...item, people: [...e.target.selectedOptions].map((o) => o.value) } : item))}>{data.employees.filter((employee) => employee.status === '在职').map((employee) => <option key={employee.id} value={employee.id}>{employee.name}</option>)}</select></label>
        <label><input type="checkbox" checked={node.notify} onChange={(e) => save(nodes.map((item) => item.id === node.id ? { ...item, notify: e.target.checked } : item))} /> 发送消息</label>
      </div></details>
    </article>)}<p><strong>完成</strong></p>
    <form className="cx-actions" onSubmit={(e) => { e.preventDefault(); if (!name.trim()) return; save([...nodes, { id: fieldId(), name: name.trim(), scope: 'order', roles: [], people: [], notify: false }]); setName(''); }}>
      <input aria-label="新增节点名称" value={name} onChange={(e) => setName(e.target.value)} required /><button>添加普通节点</button>
    </form>
  </section>;
}

export function RoleConfig({ data, update, log }) {
  const [name, setName] = useState('');
  const [selected, setSelected] = useState('系统管理员');
  const current = data.roles.some((role) => role.name === selected) ? selected : data.roles[0]?.name;
  return <section className="cx-panel cx-role-page"><h1>角色与权限</h1><p>选择角色，查看和配置该角色的模块访问权限</p><div className="cx-role-layout"><nav className="cx-role-list" aria-label="角色列表">{data.roles.map((role) => <button key={role.name} aria-pressed={role.name === current} onClick={() => setSelected(role.name)}>{role.name}<small>{role.permissions.includes('all') ? '全部权限' : role.permissions.length + ' 项权限'}</small></button>)}</nav><div className="cx-role-content">
    {data.roles.filter((role) => role.name === current).map((role) => <article key={role.name} className="cx-node"><div className="cx-heading"><strong>{role.name}</strong>{role.name !== '系统管理员' && <button className="cx-danger" onClick={() => { if (window.confirm('确认删除此角色？')) { update('roles', (rows) => rows.filter((row) => row.name !== role.name)); log('删除角色', role.name); } }}>删除角色</button>}</div>
      {role.name === '系统管理员' ? <p>固定角色 · 全部权限</p> : <div className="cx-checks">{Object.entries({ ...menuNames, editRestricted: '受限订单编辑' }).map(([key, label]) => <label key={key}><input type="checkbox" checked={role.permissions.includes(key)} onChange={(e) => { const checked = e.target.checked; update('roles', (rows) => rows.map((row) => row.name === role.name ? { ...row, permissions: checked ? [...row.permissions, key] : row.permissions.filter((perm) => perm !== key) } : row)); log('修改菜单权限', role.name); }} /> {label}</label>)}</div>}
    </article>)}
    </div></div><form className="cx-actions cx-form-footer" onSubmit={(e) => { e.preventDefault(); if (!name.trim() || data.roles.some((role) => role.name === name.trim())) return; update('roles', (rows) => [...rows, { name: name.trim(), permissions: [] }]); log('新建角色', name.trim()); setName(''); }}>
      <input aria-label="角色名称" placeholder="输入新角色名称" value={name} onChange={(e) => setName(e.target.value)} required /><button>新建角色</button>
    </form>
  </section>;
}

export function AccountControls({ data, update, log }) {
  return <section className="cx-panel"><h2>账号与小程序绑定</h2><div className="table-wrap"><table><thead><tr><th>员工</th><th>登录账号</th><th>邮箱</th><th>小程序</th><th>操作</th></tr></thead><tbody>{data.employees.map((employee) => <tr key={employee.id}><td>{employee.name}</td><td>{employee.code}</td>
    <td><input type="email" aria-label={employee.name + '邮箱'} defaultValue={employee.email} onBlur={(e) => { const value = e.target.value.trim(); if (e.target.checkValidity() && value !== (employee.email || '')) { update('employees', (rows) => rows.map((row) => row.id === employee.id ? { ...row, email: value } : row)); log('修改邮箱', employee.code); } }} /></td>
    <td>{employee.bound ? '已绑定' : '未绑定'}</td><td><div className="cx-actions">{employee.bound && <button onClick={() => { update('employees', (rows) => rows.map((row) => row.id === employee.id ? { ...row, bound: false } : row)); log('PC 解除绑定', employee.code); }}>解除绑定</button>}
    <button onClick={() => { const password = window.prompt('设置新的演示密码'); if (password?.trim()) { update('employees', (rows) => rows.map((row) => row.id === employee.id ? { ...row, password } : row)); log('重置密码', employee.code); } }}>重置密码</button></div></td></tr>)}</tbody></table></div></section>;
}

export function LogView({ logs }) {
  const [from, setFrom] = useState(() => new Date(Date.now() - 29 * 864e5).toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' }));
  const [to, setTo] = useState('');
  const [type, setType] = useState('');
  const rows = logs.filter((row) => {
    const day = new Date(row.at).toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' });
    return (!from || day >= from) && (!to || day <= to) && (!type || row.type === type);
  });
  return <section className="cx-panel"><h1>日志管理</h1><div className="cx-actions"><label>开始日期 <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></label><label>结束日期 <input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></label><select aria-label="日志类型" value={type} onChange={(e) => setType(e.target.value)}><option value="">全部日志</option><option>操作日志</option><option>登录日志</option></select></div>
    <div className="table-wrap"><table><thead><tr><th>时间</th><th>操作人</th><th>端</th><th>操作与对象</th><th>结果</th></tr></thead><tbody>{rows.map((row) => <tr key={row.id}><td>{displayTime(row.at)}</td><td>{row.actor}</td><td>{row.end || 'PC'}</td><td>{row.action} · {row.target}</td><td>{row.result}</td></tr>)}</tbody></table></div>{!rows.length && <p>暂无日志。</p>}
  </section>;
}

export function MessageView({ data, actor, update, openOrder }) {
  const messages = data.messages.filter((message) => message.recipient === actor.id);
  return <section className="cx-panel"><h1>消息</h1>
    <label><input type="checkbox" checked={Boolean(actor.emailOptIn)} onChange={(e) => { const emailOptIn = e.target.checked; update('employees', (rows) => rows.map((row) => row.id === actor.id ? { ...row, emailOptIn } : row)); }} /> 接收审核邮件</label>
    <p className="cx-muted">邮件仅演示订阅状态。</p>
    {messages.map((message) => <article className="cx-node" key={message.id}><strong>{message.title}</strong><p>{message.orderId} · {displayTime(message.at)}</p>{openOrder && <button onClick={() => openOrder(message.orderId)}>查看订单</button>}</article>)}
    {!messages.length && <p>暂无消息。</p>}
  </section>;
}
