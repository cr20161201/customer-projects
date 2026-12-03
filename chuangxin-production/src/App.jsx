import { useEffect, useRef, useState } from 'react';
import {
  CheckCircle2, ChevronDown, ChevronRight, ClipboardCheck, Edit3, Factory, FileText,
  FlaskConical, HelpCircle, Layers3, LayoutList, Menu, PackageCheck, PanelLeftClose,
  PanelLeftOpen, Plus, RotateCcw, Save, ScanLine, Search, Send, ShieldCheck,
  ShoppingBag, SlidersHorizontal, Trash2, UserCog, Users, X,
} from 'lucide-react';
import { CustomerProgress, MiniProgram, Orders } from './DemoWorkspace';
import { AccountControls, FlowConfig, LogView, MessageView, RoleConfig } from './DemoAdmin';
import { canOperate, canStart, completed, defaultNodes, demoRoles, fieldId, lookupProductionNotice, makeOrder, nodeStatus, timestamp } from './demoFlow';
import {
  initialCustomers, initialEmployees, initialFactories, initialMaterials,
  initialOrders, initialSuppliers, masterConfigs,
} from './data';

const STORAGE_KEY = 'cx-production-demo-v2';

const navGroups = [
  { label: '业务单据', items: [{ key: 'orders', label: '订单管理', icon: FileText }] },
  { label: '生产协同', items: [
    { key: 'progress', label: '进度登记', icon: ScanLine },
    { key: 'nodes', label: '节点配置', icon: SlidersHorizontal },
  ] },
  { label: '质量管理', items: [{ key: 'quality', label: '质检管理', icon: ClipboardCheck }, { key: 'shipping', label: '发货管理', icon: PackageCheck }] },
  { label: '基础资料', items: [
    { key: 'materials', label: '针织面料', icon: Layers3 },
    { key: 'customers', label: '客户管理', icon: Users },
    { key: 'suppliers', label: '供应商管理', icon: ShoppingBag },
    { key: 'factories', label: '工厂管理', icon: Factory },
  ] },
  { label: '组织权限', items: [
    { key: 'employees', label: '员工管理', icon: UserCog },
    { key: 'roles', label: '角色与权限', icon: ShieldCheck }, { key: 'logs', label: '日志管理', icon: LayoutList },
  ] },
];

navGroups.push({ label: "消息", items: [{ key: "messages", label: "消息", icon: Send }] });

const pageTitles = Object.fromEntries(navGroups.flatMap((g) => g.items.map((i) => [i.key, i.label])));
function seedData() {
  const roleByIndex = ['系统管理员', '录单员', '生产跟单员', '质检员', '发货员'];
  const employees = initialEmployees.map((employee, i) => ({ ...employee, role: roleByIndex[i], password: 'demo1234' }));
  employees.push({ id: 'EMP-006', code: 'E006', name: '周敏', department: '业务部', role: '审核员', status: '在职', password: 'demo1234' });
  const orders = initialOrders.map((source, index) => {
    const items = source.items.map((line, i) => {
      const factory = initialFactories.find((row) => row.name === source.factory) || initialFactories[0];
      const assigned = index === 0 ? initialFactories[i % 2] : factory;
      return { id: fieldId(), factoryId: assigned.id, factory: assigned.name, materialId: line.materialId, material: line.name,
        code: line.code, color: line.color, unit: line.unit, qty: line.qty, price: line.price };
    });
    const order = makeOrder({
      id: source.id, customerId: source.customerId, customer: source.customer, salesperson: source.salesperson,
      orderDate: source.orderDate, deliveryDate: source.deliveryDate, remark: source.remark, items,
    }, defaultNodes, employees[1]);
    if (index === 0) {
      order.started = true;
      order.states.review = { status: '已完成', operator: employees[5].name, at: timestamp() };
      for (const factory of order.factoryOrders) {
        order.states['production:' + factory.id] = { status: '进行中', operator: employees[2].name, at: timestamp() };
      }
    }
    return order;
  });
  return { materials: initialMaterials, customers: initialCustomers, suppliers: initialSuppliers, factories: initialFactories,
    employees, nodes: defaultNodes, orders, roles: demoRoles, logs: [], messages: [] };
}

function usePersistentData() {
  const [data, setData] = useState(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || seedData(); } catch { return seedData(); }
  });
  const [storageError, setStorageError] = useState(false);
  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); setStorageError(false); } catch { setStorageError(true); }
  }, [data]);
  useEffect(() => {
    function sync(event) {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try { setData(JSON.parse(event.newValue)); } catch { /* keep current state */ }
    }
    addEventListener('storage', sync);
    return () => removeEventListener('storage', sync);
  }, []);
  const update = (key, value) => setData((previous) => ({ ...previous, [key]: typeof value === 'function' ? value(previous[key]) : value }));
  const reset = () => { localStorage.removeItem(STORAGE_KEY); localStorage.removeItem('cx-mini-bound'); location.reload(); };
  return { data, update, reset, setData, storageError };
}

function Button({ children, icon: Icon, variant = 'primary', size = 'md', className = '', ...props }) {
  return <button className={`btn btn-${variant} btn-${size} ${className}`} {...props}>{Icon && <Icon size={size === 'sm' ? 15 : 17} />}{children}</button>;
}

function IconButton({ icon: Icon, label, variant = 'ghost', ...props }) {
  return <button className={`icon-btn icon-btn-${variant}`} title={label} aria-label={label} {...props}><Icon size={18} /></button>;
}

function StatusBadge({ value }) {
  const type = ['已完成', '合格', '启用', '在职', '合作中', '生产中'].includes(value) ? 'success'
    : ['进行中', '待复检'].includes(value) ? 'warning'
      : ['待审核', '待生产'].includes(value) ? 'info'
        : ['不合格', '停用', '离职'].includes(value) ? 'danger' : 'neutral';
  return <span className={`status status-${type}`}><i />{value}</span>;
}

function Dialog({ open, title, subtitle, children, onClose, width = '680px', footer, className = '' }) {
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && onClose?.();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return <div className="dialog-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose?.()}>
    <section className={`dialog ${className}`} style={{ '--dialog-width': width }}>
      <header className="dialog-header"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><IconButton icon={X} label="关闭" onClick={onClose} /></header>
      <div className="dialog-body">{children}</div>
      {footer && <footer className="dialog-footer">{footer}</footer>}
    </section>
  </div>;
}

function EmptyState({ icon: Icon = FileText, title = '暂无数据', text = '请调整筛选条件后重试' }) {
  return <div className="empty"><Icon size={32} /><strong>{title}</strong><span>{text}</span></div>;
}

function PageHeader({ title, subtitle, actions }) {
  return <div className="page-header"><div><h1>{title}</h1><p>{subtitle}</p></div>{actions && <div className="page-actions">{actions}</div>}</div>;
}

function SearchField({ value, onChange, placeholder = '搜索' }) {
  return <label className="search-field"><Search size={17} /><input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} /></label>;
}

function FormField({ label, required, wide, children }) {
  return <label className={`form-field ${wide ? 'field-wide' : ''}`}><span>{label}{required && <b>*</b>}</span>{children}</label>;
}

function MasterDataPage({ type, rows, setRows, showToast }) {
  const config = masterConfigs[type];
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const filtered = rows.filter((row) => Object.values(row).some((v) => String(v).toLowerCase().includes(search.toLowerCase())));
  const save = (event) => {
    event.preventDefault();
    const form = Object.fromEntries(new FormData(event.currentTarget));
    if (editing?.id) setRows((old) => old.map((row) => row.id === editing.id ? { ...row, ...form } : row));
    else setRows((old) => [...old, { ...form, id: `${config.idPrefix}${String(old.length + 1).padStart(3, '0')}`, status: type === 'factories' ? '生产中' : type === 'materials' ? '启用' : '合作中' }]);
    setEditing(null);
    showToast(editing?.id ? '资料已更新' : '资料已新增');
  };
  const remove = (row) => {
    if (!confirm(`确认删除“${row.name}”？`)) return;
    setRows((old) => old.filter((item) => item.id !== row.id));
    showToast('资料已删除');
  };
  return <>
    <PageHeader title={config.title} subtitle={config.subtitle} actions={<Button icon={Plus} onClick={() => setEditing({})}>新增资料</Button>} />
    <div className="content-panel">
      <div className="toolbar"><SearchField value={search} onChange={setSearch} placeholder="搜索编码、名称或联系人" /><span className="record-count">共 {filtered.length} 条记录</span></div>
      <div className="table-wrap"><table><thead><tr>{config.columns.map(([key, label]) => <th key={key}>{label}</th>)}<th className="sticky-action">操作</th></tr></thead>
        <tbody>{filtered.map((row) => <tr key={row.id}>{config.columns.map(([key]) => <td key={key}>{key === 'status' ? <StatusBadge value={row[key]} /> : <span className={key === 'name' ? 'cell-primary' : ''}>{row[key]}</span>}</td>)}
          <td className="sticky-action table-actions"><IconButton icon={Edit3} label="编辑" onClick={() => setEditing(row)} /><IconButton icon={Trash2} label="删除" onClick={() => remove(row)} /></td></tr>)}</tbody></table>{!filtered.length && <EmptyState />}</div>
    </div>
    <Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing?.id ? `编辑${config.title.replace('管理', '')}` : `新增${config.title.replace('管理', '')}`} subtitle="请完整填写基础资料信息" footer={<><Button variant="secondary" onClick={() => setEditing(null)}>取消</Button><Button icon={Save} form="master-form" type="submit">保存</Button></>}>
      <form id="master-form" className="form-grid" onSubmit={save}>{config.fields.map(([key, label], index) => <FormField key={key} label={label} required={index < 2} wide={['name', 'address', 'materials', 'capability'].includes(key)}><input name={key} required={index < 2} defaultValue={editing?.[key] || (key === 'code' ? `${config.codePrefix}${String(rows.length + 1).padStart(4, '0')}` : '')} /></FormField>)}
        {editing?.id && <FormField label="状态"><select name="status" defaultValue={editing.status}><option>启用</option><option>合作中</option><option>生产中</option><option>停用</option></select></FormField>}</form>
    </Dialog>
  </>;
}

function ScannerDialog({ open, orders, onClose, onFound }) {
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const [manual, setManual] = useState('');
  const [noticeError, setNoticeError] = useState('');
  const [cameraState, setCameraState] = useState('正在启动摄像头…');
  useEffect(() => {
    if (!open) return undefined;
    let alive = true;
    setNoticeError('');
    (async () => {
      try {
        const { BrowserQRCodeReader } = await import('@zxing/browser');
        const reader = new BrowserQRCodeReader();
        controlsRef.current = await reader.decodeFromVideoDevice(undefined, videoRef.current, (result) => {
          if (!alive || !result) return;
          const hit = lookupProductionNotice(orders, result.getText());
          if (hit.error) setNoticeError(hit.error);
          else onFound(hit.orderId, hit.factoryId);
        });
        if (alive) setCameraState('将生产通知单上的二维码对准扫描框');
        else controlsRef.current?.stop?.();
      } catch {
        if (alive) setCameraState('未获取摄像头权限，可使用下方单号查询');
      }
    })();
    return () => { alive = false; controlsRef.current?.stop?.(); controlsRef.current = null; };
  }, [open, orders]);
  const submitManual = () => {
    const hit = lookupProductionNotice(orders, manual);
    if (hit.error) setNoticeError(hit.error);
    else onFound(hit.orderId, hit.factoryId);
  };
  return <Dialog open={open} onClose={onClose} title="扫描订单二维码" subtitle="识别生产通知单并进入进度登记" width="520px">
    <div className="scanner-box"><video ref={videoRef} muted playsInline /><div className="scan-corners"><i /><i /><i /><i /><span /></div><div className="camera-hint"><ScanLine size={17} />{cameraState}</div></div>
    <div className="or-divider"><span>或输入订单号</span></div>
    <div className="manual-scan"><input value={manual} onChange={(e) => setManual(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submitManual()} placeholder={`例如 ${orders[0]?.id || 'ORD-20261018-001'}`} /><Button icon={Search} onClick={submitManual}>查询</Button></div>
    {noticeError && <p role="alert">{noticeError}</p>}
    <div className="demo-tip"><HelpCircle size={16} /><span>Demo 测试：可直接点击填入示例单号</span><button onClick={() => setManual(orders[0]?.id || '')}>使用示例</button></div>
  </Dialog>;
}

function EmployeesPage({ employees, setEmployees, roles, showToast }) {
  const [search, setSearch] = useState(''); const [editing, setEditing] = useState(null);
  const filtered = employees.filter((item) => Object.values(item).some((v) => String(v).toLowerCase().includes(search.toLowerCase())));
  const save = (event) => { event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget)); if (editing.id) setEmployees((old) => old.map((e) => e.id === editing.id ? { ...e, ...values } : e)); else setEmployees((old) => [...old, { ...values, password: values.password || 'demo1234', id: `EMP-${String(old.length + 1).padStart(3, '0')}` }]); setEditing(null); showToast('员工资料已保存'); };
  return <><PageHeader title="员工管理" subtitle="管理员工档案、所属部门与系统角色" actions={<Button icon={Plus} onClick={() => setEditing({})}>新增员工</Button>} /><div className="content-panel"><div className="toolbar"><SearchField value={search} onChange={setSearch} placeholder="搜索工号、姓名、部门或角色" /><span className="record-count">共 {filtered.length} 名员工</span></div><div className="table-wrap"><table><thead><tr><th>工号</th><th>员工</th><th>所属部门</th><th>角色</th><th>联系电话</th><th>状态</th><th className="sticky-action">操作</th></tr></thead><tbody>{filtered.map((employee) => <tr key={employee.id}><td>{employee.code}</td><td><div className="employee-cell"><span>{employee.name.slice(-2)}</span><strong>{employee.name}</strong></div></td><td>{employee.department}</td><td><span className="role-tag"><ShieldCheck size={14} />{employee.role}</span></td><td>{employee.phone}</td><td><StatusBadge value={employee.status} /></td><td className="sticky-action table-actions"><IconButton icon={Edit3} label="编辑" onClick={() => setEditing(employee)} /></td></tr>)}</tbody></table></div></div><Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing?.id ? '编辑员工' : '新增员工'} width="600px" footer={<><Button variant="secondary" onClick={() => setEditing(null)}>取消</Button><Button icon={Save} type="submit" form="employee-form">保存</Button></>}><form id="employee-form" className="form-grid" onSubmit={save}><FormField label="工号" required><input name="code" required defaultValue={editing?.code || `E${String(employees.length + 1).padStart(3, '0')}`} /></FormField>{!editing?.id && <FormField label="初始密码" required><input name="password" type="password" required /></FormField>}<FormField label="姓名" required><input name="name" required defaultValue={editing?.name || ''} /></FormField><FormField label="所属部门" required><select name="department" defaultValue={editing?.department || '生产部'}><option>管理部</option><option>业务部</option><option>生产部</option><option>品质部</option><option>仓储部</option></select></FormField><FormField label="系统角色" required><select name="role" defaultValue={editing?.role || '生产跟单'}>{roles.map((r) => <option key={r.name}>{r.name}</option>)}</select></FormField><FormField label="联系电话"><input name="phone" defaultValue={editing?.phone || ''} /></FormField><FormField label="在职状态"><select name="status" defaultValue={editing?.status || '在职'}><option>在职</option><option>离职</option></select></FormField></form></Dialog></>;
}

export default function App() {
  const { data, update, reset, setData, storageError } = usePersistentData();
  const [page, setPage] = useState('orders');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState('');
  const toastTimer = useRef(null);
  const [currentEmployeeId, setCurrentEmployeeId] = useState('EMP-001');
  const [hash, setHash] = useState(location.hash);
  const [requestedOrder, setRequestedOrder] = useState('');
  const currentUser = data.employees.find((employee) => employee.id === currentEmployeeId) || data.employees[0];
  const permissions = data.roles.find((role) => role.name === currentUser.role)?.permissions || [];
  const canSee = (key) => key === 'messages' || permissions.includes('all') || permissions.includes(key);
  const visibleGroups = navGroups.map((group) => ({ ...group, items: group.items.filter((item) => canSee(item.key)) })).filter((group) => group.items.length);
  const activePage = canSee(page) ? page : visibleGroups[0]?.items[0]?.key;
  useEffect(() => {
    const listener = () => setHash(location.hash);
    addEventListener('hashchange', listener);
    return () => { removeEventListener('hashchange', listener); clearTimeout(toastTimer.current); };
  }, []);
  function showToast(message) {
    setToast(message);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2200);
  }
  function newLog(action, target, actor, result = '成功', end = 'PC') {
    return { id: fieldId(), action, target, actor: actor.name, at: timestamp(), result, end,
      type: action.includes('绑定') && end === '小程序' && action !== '解除绑定' ? '登录日志' : '操作日志' };
  }
  function log(action, target, result, actor = currentUser, end = 'PC') {
    update('logs', (rows) => [newLog(action, target, actor, result, end), ...rows]);
  }
  function save(order, action, actor = currentUser, end = 'PC') {
    setData((previous) => {
      const old = previous.orders.find((row) => row.id === order.id);
      if (old?.closed || old?.finished) return previous;
      const first = order.flow[0];
      if (first && (old?.coreLocked || (first.scope === 'factory' ? order.factoryOrders.some((factory) => nodeStatus(order, first, factory.id) !== '未开始') : nodeStatus(order, first) !== '未开始'))) {
        order = { ...order, coreLocked: true };
      }
      if (old?.started || (first && order.coreLocked)) order = { ...order, started: true };
      const last = order.flow.at(-1);
      if (last && completed(order, last)) order = { ...order, finished: true };
      const notifications = [];
      if (!order.closed && !order.finished) {
        const push = (employee, title) => {
          if (employee?.status === '在职') notifications.push({ id: fieldId(), recipient: employee.id, title, orderId: order.id, at: timestamp() });
        };
        for (const node of order.flow.filter((row) => row.notify)) {
          const targets = node.scope === 'factory' ? order.factoryOrders : [null];
          for (const target of targets) {
            if (nodeStatus(order, node, target?.id) === '未开始' && canStart(order, node, target?.id) &&
              (!old || !canStart(old, node, target?.id))) {
              for (const employee of previous.employees.filter((employee) => canOperate(previous, employee, node))) {
                push(employee, [target?.name, node.name + '可处理'].filter(Boolean).join(' · '));
              }
            }
          }
          if (node.id === 'review' && old && nodeStatus(old, node) !== nodeStatus(order, node) && ['失败', '已完成'].includes(nodeStatus(order, node))) {
            push(previous.employees.find((employee) => employee.id === order.creatorId), nodeStatus(order, node) === '已完成' ? '审核成功' : '审核失败');
          }
        }
      }
      return { ...previous, orders: old ? previous.orders.map((row) => row.id === order.id ? order : row) : [order, ...previous.orders],
        logs: [newLog(action, order.id, actor, '成功', end), ...previous.logs], messages: [...notifications, ...previous.messages] };
    });
    showToast(action + '成功');
  }
  function binding(id, bound) {
    const employee = data.employees.find((row) => row.id === id);
    update('employees', (rows) => rows.map((row) => row.id === id ? { ...row, bound } : row));
    log(bound ? '小程序登录绑定' : '解除绑定', employee.code, '成功', employee, '小程序');
  }
  function navigate(key) { setRequestedOrder(''); setPage(key); setMobileNav(false); }
  if (hash.startsWith('#share/')) return <CustomerProgress order={data.orders.find((row) => row.shareId === hash.slice(7))} />;
  if (hash === '#mini') return <><MiniProgram data={data} save={(order, action, actor) => save(order, action, actor, '小程序')}
    log={(action, target, result) => log(action, target, result, { name: target }, '小程序')} Scanner={ScannerDialog}
    bind={(id) => binding(id, true)} unbind={(id) => binding(id, false)} />{storageError && <p role="alert">本机存储空间不足。</p>}</>;

  let content;
  if (masterConfigs[activePage]) content = <MasterDataPage key={activePage} type={activePage} rows={data[activePage]} setRows={(value) => { update(activePage, value); log('维护基础资料', pageTitles[activePage]); }} showToast={showToast} />;
  else if (['orders', 'progress', 'quality', 'shipping'].includes(activePage)) content = <Orders key={activePage + currentUser.id + requestedOrder} data={data} actor={currentUser} save={save} log={log} Scanner={ScannerDialog} mode={activePage} initialOrder={requestedOrder} />;
  else if (activePage === 'nodes') content = <FlowConfig nodes={data.nodes} data={data} update={update} log={log} />;
  else if (activePage === 'employees') content = <><EmployeesPage employees={data.employees} setEmployees={(value) => { update('employees', value); log('维护员工资料', '员工管理'); }} roles={data.roles} showToast={showToast} /><AccountControls data={data} update={update} log={log} /></>;
  else if (activePage === 'roles') content = <RoleConfig data={data} update={update} log={log} />;
  else if (activePage === 'logs') content = <LogView logs={data.logs} />;
  else if (activePage === 'messages') content = <MessageView key={currentUser.id} data={data} actor={currentUser} update={update}
    openOrder={permissions.some((key) => ['all', 'orders', 'progress', 'quality', 'shipping'].includes(key)) ? (id) => {
      setRequestedOrder(id);
      setPage(['orders', 'progress', 'quality', 'shipping'].find(canSee));
    } : undefined} />;

  return <div className={`app-shell ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
    <aside className={`sidebar ${mobileNav ? 'mobile-open' : ''}`}><div className="brand"><span className="brand-mark"><FlaskConical size={24} /></span><div><strong>创新精细化工</strong><small>生产协同平台</small></div><IconButton icon={X} label="关闭导航" className="mobile-close" onClick={() => setMobileNav(false)} /></div><nav>{visibleGroups.map((group) => <section key={group.label}><h3>{group.label}</h3>{group.items.map((item) => { const Icon = item.icon; return <button key={item.key} className={activePage === item.key ? 'active' : ''} onClick={() => navigate(item.key)} title={!sidebarOpen ? item.label : ''}><Icon size={19} /><span>{item.label}</span>{activePage === item.key && <i />}</button>; })}</section>)}</nav><div className="sidebar-footer">{permissions.includes('all') && <button onClick={reset} title="重置 Demo 数据"><RotateCcw size={17} /><span>重置 Demo 数据</span></button>}<div className="company-stamp"><span>CX</span><p><strong>广东创新</strong><small>Fine Chemical</small></p></div></div></aside>
    {mobileNav && <div className="mobile-overlay" onClick={() => setMobileNav(false)} />}
    <header className="topbar"><div className="topbar-left"><IconButton icon={Menu} label="打开导航" className="mobile-menu" onClick={() => setMobileNav(true)} /><IconButton icon={sidebarOpen ? PanelLeftClose : PanelLeftOpen} label={sidebarOpen ? '收起导航' : '展开导航'} className="desktop-sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} /><div className="breadcrumb"><span>工作台</span><ChevronRight size={15} /><strong>{pageTitles[activePage]}</strong></div></div><div className="topbar-right"><a href="#mini" target="_blank" rel="noreferrer">小程序演示</a><div className="role-switch"><span>演示身份</span><select value={currentEmployeeId} onChange={(e) => setCurrentEmployeeId(e.target.value)}>{data.employees.filter((e) => e.status === '在职').map((e) => <option key={e.id} value={e.id}>{e.name} · {e.role}</option>)}</select></div><button className="profile"><span>{currentUser.name.slice(-2)}</span><p><strong>{currentUser.name}</strong><small>{currentUser.role}</small></p><ChevronDown size={16} /></button></div></header>
    <main className="main-content">{storageError && <p role="alert">本机存储空间不足，请移除部分图片。</p>}{content}</main>
    {toast && <div className="toast"><CheckCircle2 size={19} />{toast}</div>}
  </div>;
}
