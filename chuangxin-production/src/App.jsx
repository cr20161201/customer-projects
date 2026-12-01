import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle, ArrowDown, ArrowLeft, ArrowUp, BadgeCheck, Building2, CalendarDays,
  Check, CheckCircle2, ChevronDown, ChevronRight, CircleDollarSign, ClipboardCheck,
  Clock3, Download, Edit3, Eye, Factory, FileCheck2, FileText, Filter, FlaskConical,
  HelpCircle, ImagePlus, Layers3, LayoutList, Menu, MoreHorizontal, PackageCheck,
  PanelLeftClose, PanelLeftOpen, Plus, Printer, QrCode, RotateCcw, Save, ScanLine,
  Search, Send, Settings2, ShieldCheck, ShoppingBag, SlidersHorizontal, Trash2,
  UserCog, Users, X, XCircle,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import SharedOrderPage from './SharedOrderPage';
import { normalizeWorkflow, isQualityNode } from './workflow';
import {
  initialCustomers, initialEmployees, initialFactories, initialInspections, initialMaterials,
  initialNodes, initialOrders, initialRoles, initialSuppliers, masterConfigs, permissionGroups,
} from './data';

const STORAGE_KEY = 'cx-production-demo-v1';

const navGroups = [
  { label: '业务单据', items: [{ key: 'orders', label: '订单管理', icon: FileText }] },
  { label: '生产协同', items: [
    { key: 'progress', label: '进度登记', icon: ScanLine },
    { key: 'nodes', label: '节点配置', icon: SlidersHorizontal },
  ] },
  { label: '质量管理', items: [{ key: 'quality', label: '质检管理', icon: ClipboardCheck }] },
  { label: '基础资料', items: [
    { key: 'materials', label: '针织面料', icon: Layers3 },
    { key: 'customers', label: '客户管理', icon: Users },
    { key: 'suppliers', label: '供应商管理', icon: ShoppingBag },
    { key: 'factories', label: '工厂管理', icon: Factory },
  ] },
  { label: '组织权限', items: [
    { key: 'employees', label: '员工管理', icon: UserCog },
    { key: 'roles', label: '角色与权限', icon: ShieldCheck },
  ] },
];

const pageTitles = Object.fromEntries(navGroups.flatMap((g) => g.items.map((i) => [i.key, i.label])));
const money = (value) => Number(value || 0).toLocaleString('zh-CN', { style: 'currency', currency: 'CNY' });
const orderAmount = (order) => order.items.reduce((sum, item) => sum + Number(item.qty) * Number(item.price), 0);
const dateTime = () => new Date().toLocaleString('zh-CN', { hour12: false }).replaceAll('/', '-');

function usePersistentData() {
  const [data, setData] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return normalizeWorkflow(JSON.parse(saved));
    } catch { /* use seed data */ }
    return normalizeWorkflow({
      materials: initialMaterials, customers: initialCustomers, suppliers: initialSuppliers,
      factories: initialFactories, employees: initialEmployees, nodes: initialNodes,
      orders: initialOrders, inspections: initialInspections, roles: initialRoles,
    });
  });
  useEffect(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(data)), [data]);
  const update = (key, value) => setData((previous) => normalizeWorkflow({ ...previous, [key]: typeof value === 'function' ? value(previous[key]) : value }));
  const reset = () => {
    localStorage.removeItem(STORAGE_KEY);
    location.reload();
  };
  return { data, update, reset };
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

function OrderEditor({ open, order, data, onClose, onSave }) {
  const blankItem = { materialId: '', code: '', name: '', color: '', qty: 0, unit: 'kg', price: 0 };
  const [draft, setDraft] = useState(null);
  useEffect(() => {
    if (!open) return;
    setDraft(order ? structuredClone(order) : {
      customerId: '', customer: '', contact: '', phone: '', salesperson: '王雅琴',
      orderDate: new Date().toISOString().slice(0, 10), deliveryDate: '', factory: '', status: '待审核', remark: '', items: [blankItem], progress: [],
    });
  }, [open, order]);
  if (!draft) return null;
  const change = (key, value) => setDraft((old) => ({ ...old, [key]: value }));
  const chooseCustomer = (id) => {
    const customer = data.customers.find((item) => item.id === id);
    setDraft((old) => ({ ...old, customerId: id, customer: customer?.name || '', contact: customer?.contact || '', phone: customer?.phone || '' }));
  };
  const chooseMaterial = (index, id) => {
    const material = data.materials.find((item) => item.id === id);
    setDraft((old) => ({ ...old, items: old.items.map((item, i) => i === index ? { ...item, materialId: id, code: material?.code || '', name: material?.name || '', unit: material?.unit || 'kg', color: material?.color || '' } : item) }));
  };
  const updateItem = (index, key, value) => setDraft((old) => ({ ...old, items: old.items.map((item, i) => i === index ? { ...item, [key]: value } : item) }));
  const total = orderAmount(draft);
  const submit = () => {
    if (!draft.customerId || !draft.deliveryDate || !draft.items.length || draft.items.some((i) => !i.materialId || Number(i.qty) <= 0)) {
      alert('请填写客户、交期和完整的商品明细。'); return;
    }
    onSave(draft);
  };
  return <Dialog open={open} onClose={onClose} title={order ? '编辑订单' : '新建客户订单'} subtitle={order?.id || '单号将在保存后自动生成'} width="980px" className="order-dialog" footer={<><div className="dialog-total"><span>订单合计</span><strong>{money(total)}</strong></div><Button variant="secondary" onClick={onClose}>取消</Button><Button icon={Save} onClick={submit}>保存订单</Button></>}>
    <div className="section-title"><Users size={18} /><span>客户与业务信息</span></div>
    <div className="form-grid three-col">
      <FormField label="客户" required wide><select value={draft.customerId} onChange={(e) => chooseCustomer(e.target.value)}><option value="">请选择客户</option>{data.customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></FormField>
      <FormField label="联系人"><input value={draft.contact} onChange={(e) => change('contact', e.target.value)} /></FormField>
      <FormField label="联系电话"><input value={draft.phone} onChange={(e) => change('phone', e.target.value)} /></FormField>
      <FormField label="业务员"><input value={draft.salesperson} onChange={(e) => change('salesperson', e.target.value)} /></FormField>
      <FormField label="下单日期"><input type="date" value={draft.orderDate} onChange={(e) => change('orderDate', e.target.value)} /></FormField>
      <FormField label="交货日期" required><input type="date" value={draft.deliveryDate} onChange={(e) => change('deliveryDate', e.target.value)} /></FormField>
      <FormField label="生产工厂" wide><select value={draft.factory} onChange={(e) => change('factory', e.target.value)}><option value="">请选择工厂</option>{data.factories.map((f) => <option key={f.id}>{f.name}</option>)}</select></FormField>
      <FormField label="订单状态"><select value={draft.status} onChange={(e) => change('status', e.target.value)}><option>待审核</option><option>待生产</option><option>生产中</option><option>已完成</option></select></FormField>
    </div>
    <div className="section-title section-space"><PackageCheck size={18} /><span>商品明细</span><Button size="sm" variant="secondary" icon={Plus} onClick={() => change('items', [...draft.items, blankItem])}>添加商品</Button></div>
    <div className="line-items"><div className="line-item line-head"><span>面料</span><span>颜色</span><span>数量</span><span>单价</span><span>金额</span><span /></div>
      {draft.items.map((item, index) => <div className="line-item" key={index}>
        <select value={item.materialId} onChange={(e) => chooseMaterial(index, e.target.value)}><option value="">选择面料</option>{data.materials.map((m) => <option key={m.id} value={m.id}>{m.code} · {m.name}</option>)}</select>
        <input value={item.color} onChange={(e) => updateItem(index, 'color', e.target.value)} placeholder="颜色" />
        <div className="input-unit"><input type="number" min="0" value={item.qty} onChange={(e) => updateItem(index, 'qty', Number(e.target.value))} /><span>{item.unit}</span></div>
        <div className="input-unit"><span>¥</span><input type="number" min="0" step="0.1" value={item.price} onChange={(e) => updateItem(index, 'price', Number(e.target.value))} /></div>
        <strong>{money(Number(item.qty) * Number(item.price))}</strong>
        <IconButton icon={Trash2} label="删除商品" disabled={draft.items.length === 1} onClick={() => change('items', draft.items.filter((_, i) => i !== index))} />
      </div>)}</div>
    <FormField label="生产要求 / 备注" wide><textarea rows="3" value={draft.remark} onChange={(e) => change('remark', e.target.value)} placeholder="填写色差、手感、工艺等要求" /></FormField>
  </Dialog>;
}

function OrderDetail({ order, nodes, open, onClose, onPrint, onShare }) {
  if (!order) return null;
  return <Dialog open={open} onClose={onClose} title="订单详情" subtitle={order.id} width="860px" footer={<><Button variant="secondary" icon={QrCode} onClick={() => onShare(order)}>分享进度</Button><Button variant="secondary" icon={Printer} onClick={() => onPrint(order)}>生产通知单</Button><Button onClick={onClose}>关闭</Button></>}>
    <div className="detail-summary"><div><span>客户</span><strong>{order.customer}</strong></div><div><span>业务员</span><strong>{order.salesperson}</strong></div><div><span>交货日期</span><strong>{order.deliveryDate}</strong></div><div><span>订单状态</span><StatusBadge value={order.status} /></div></div>
    <div className="section-title section-space"><PackageCheck size={18} /><span>商品明细</span></div>
    <div className="table-wrap compact"><table><thead><tr><th>编码</th><th>面料</th><th>颜色</th><th>数量</th><th>单价</th><th>金额</th></tr></thead><tbody>{order.items.map((item, i) => <tr key={i}><td>{item.code}</td><td className="cell-primary">{item.name}</td><td>{item.color}</td><td>{Number(item.qty).toLocaleString()} {item.unit}</td><td>{money(item.price)}</td><td>{money(item.qty * item.price)}</td></tr>)}</tbody><tfoot><tr><td colSpan="5">合计</td><td>{money(orderAmount(order))}</td></tr></tfoot></table></div>
    <div className="section-title section-space"><Clock3 size={18} /><span>生产进度</span><small>{order.progress.length}/{nodes.filter((n) => n.enabled).length} 个节点已登记</small></div>
    <MiniTimeline order={order} nodes={nodes} />
    {order.remark && <div className="note-box"><strong>生产要求</strong><p>{order.remark}</p></div>}
  </Dialog>;
}

function OrdersPage({ data, setOrders, showToast, onOpenProgress }) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('全部状态');
  const [editing, setEditing] = useState(undefined);
  const [detail, setDetail] = useState(null);
  const [printing, setPrinting] = useState(null);
  const [sharing, setSharing] = useState(null);
  const filtered = data.orders.filter((order) => (status === '全部状态' || order.status === status) && [order.id, order.customer, order.salesperson].some((v) => v.toLowerCase().includes(search.toLowerCase())));
  const stats = [
    ['订单总数', data.orders.length, FileText, 'ink'],
    ['生产中', data.orders.filter((o) => o.status === '生产中').length, Factory, 'amber'],
    ['待处理', data.orders.filter((o) => ['待审核', '待生产'].includes(o.status)).length, Clock3, 'blue'],
    ['订单金额', money(data.orders.reduce((s, o) => s + orderAmount(o), 0)), CircleDollarSign, 'green'],
  ];
  const saveOrder = (draft) => {
    if (draft.id) setOrders((old) => old.map((o) => o.id === draft.id ? draft : o));
    else {
      const id = `ORD-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${String(data.orders.length + 1).padStart(3, '0')}`;
      setOrders((old) => [{ ...draft, id }, ...old]);
    }
    setEditing(undefined); showToast(draft.id ? '订单已更新' : '订单已创建');
  };
  return <>
    <PageHeader title="订单管理" subtitle="管理客户订单、生产通知与履约进度" actions={<Button icon={Plus} onClick={() => setEditing(null)}>新建订单</Button>} />
    <div className="stat-grid">{stats.map(([label, value, Icon, tone]) => <div className="stat-card" key={label}><div><span>{label}</span><strong className={String(value).length > 8 ? 'small-value' : ''}>{value}</strong></div><i className={`stat-icon stat-${tone}`}><Icon size={20} /></i></div>)}</div>
    <div className="content-panel">
      <div className="toolbar"><div className="toolbar-left"><SearchField value={search} onChange={setSearch} placeholder="搜索订单号、客户或业务员" /><label className="select-filter"><Filter size={16} /><select value={status} onChange={(e) => setStatus(e.target.value)}><option>全部状态</option><option>待审核</option><option>待生产</option><option>生产中</option><option>已完成</option></select></label></div><span className="record-count">共 {filtered.length} 张订单</span></div>
      <div className="table-wrap"><table><thead><tr><th>订单号</th><th>客户</th><th>业务员</th><th>下单 / 交货</th><th>数量</th><th>订单金额</th><th>进度</th><th>状态</th><th className="sticky-action">操作</th></tr></thead><tbody>{filtered.map((order) => {
        const done = order.progress.filter((p) => p.status === '已完成').length;
        const percent = Math.round((done / data.nodes.filter((n) => n.enabled).length) * 100);
        return <tr key={order.id}><td><button className="link-button" onClick={() => setDetail(order)}>{order.id}</button></td><td><span className="cell-primary">{order.customer}</span><small>{order.contact} · {order.phone}</small></td><td>{order.salesperson}</td><td><span>{order.orderDate}</span><small>交期 {order.deliveryDate}</small></td><td>{order.items.reduce((s, i) => s + Number(i.qty), 0).toLocaleString()} kg</td><td className="money-cell">{money(orderAmount(order))}</td><td><button className="progress-cell" onClick={() => onOpenProgress(order.id)}><span><i style={{ width: `${Math.min(percent, 100)}%` }} /></span><small>{done}/{data.nodes.filter((n) => n.enabled).length}</small></button></td><td><StatusBadge value={order.status} /></td><td className="sticky-action table-actions"><IconButton icon={Eye} label="查看详情" onClick={() => setDetail(order)} /><IconButton icon={Edit3} label="编辑订单" onClick={() => setEditing(order)} /><IconButton icon={Printer} label="打印生产通知单" onClick={() => setPrinting(order)} /><IconButton icon={QrCode} label="分享进度" onClick={() => setSharing(order)} /></td></tr>;
      })}</tbody></table>{!filtered.length && <EmptyState />}</div>
    </div>
    <OrderEditor open={editing !== undefined} order={editing} data={data} onClose={() => setEditing(undefined)} onSave={saveOrder} />
    <OrderDetail order={detail} nodes={data.nodes} open={!!detail} onClose={() => setDetail(null)} onPrint={(o) => { setDetail(null); setPrinting(o); }} onShare={(o) => { setDetail(null); setSharing(o); }} />
    <PrintNotice order={printing} open={!!printing} onClose={() => setPrinting(null)} />
    <ShareDialog order={sharing} open={!!sharing} onClose={() => setSharing(null)} showToast={showToast} />
  </>;
}

function MiniTimeline({ order, nodes }) {
  return <div className="mini-timeline">{nodes.filter((n) => n.enabled).sort((a, b) => a.order - b.order).map((node) => {
    const record = order.progress.find((p) => p.nodeId === node.id);
    const state = record?.status === '已完成' ? 'done' : record ? 'active' : 'pending';
    return <div className={`mini-step ${state}`} key={node.id}><div className="mini-dot">{state === 'done' ? <Check size={13} /> : node.order}</div><div><strong>{node.name}</strong><span>{record ? `${record.time} · ${record.operator}` : '待登记'}</span></div></div>;
  })}</div>;
}

function PrintNotice({ order, open, onClose }) {
  if (!order) return null;
  const qrValue = `ORDER:${order.id}`;
  return <Dialog open={open} onClose={onClose} title="生产通知单预览" subtitle="可使用 A4 纸直接打印" width="900px" className="print-dialog" footer={<><Button variant="secondary" onClick={onClose}>关闭</Button><Button icon={Printer} onClick={() => window.print()}>打印通知单</Button></>}>
    <article className="print-sheet">
      <div className="print-brand"><div className="logo-mark"><FlaskConical size={23} /></div><div><strong>广东创新精细化工实业有限公司</strong><span>GUANGDONG CHUANGXIN FINE CHEMICAL INDUSTRY CO., LTD.</span></div><div className="print-code"><QRCodeSVG value={qrValue} size={78} level="M" /><small>扫码登记进度</small></div></div>
      <h1>生 产 通 知 单</h1><div className="print-meta"><span>单据编号：<strong>{order.id}</strong></span><span>制单日期：{order.orderDate}</span></div>
      <table className="print-info"><tbody><tr><th>客户名称</th><td colSpan="3">{order.customer}</td><th>交货日期</th><td>{order.deliveryDate}</td></tr><tr><th>客户联系人</th><td>{order.contact}</td><th>联系电话</th><td>{order.phone}</td><th>负责业务员</th><td>{order.salesperson}</td></tr><tr><th>生产工厂</th><td colSpan="5">{order.factory || '-'}</td></tr></tbody></table>
      <table className="print-items"><thead><tr><th>序号</th><th>面料编码</th><th>品名/规格</th><th>颜色</th><th>数量</th><th>单位</th></tr></thead><tbody>{order.items.map((item, i) => <tr key={i}><td>{i + 1}</td><td>{item.code}</td><td>{item.name}</td><td>{item.color}</td><td>{Number(item.qty).toLocaleString()}</td><td>{item.unit}</td></tr>)}</tbody><tfoot><tr><td colSpan="4">合计</td><td>{order.items.reduce((s, i) => s + Number(i.qty), 0).toLocaleString()}</td><td>kg</td></tr></tfoot></table>
      <div className="print-remark"><strong>生产要求：</strong>{order.remark || '无特殊要求'}</div>
      <div className="print-sign"><span>制单：{order.salesperson}</span><span>生产确认：____________</span><span>审核：____________</span></div>
      <footer>打印时间：{dateTime()} · 请妥善保管并按交期组织生产</footer>
    </article>
  </Dialog>;
}

function ShareDialog({ order, open, onClose, showToast }) {
  if (!order) return null;
  const url = `${location.origin}${location.pathname}#share/${order.id}`;
  const copy = async () => { await navigator.clipboard.writeText(url); showToast('分享链接已复制'); };
  return <Dialog open={open} onClose={onClose} title="分享订单进度" subtitle={`订单 ${order.id}`} width="460px" footer={<><Button variant="secondary" onClick={() => window.open(url, '_blank')} icon={Eye}>预览 H5</Button><Button icon={Send} onClick={copy}>复制链接</Button></>}>
    <div className="share-card"><div className="share-qr"><QRCodeSVG value={url} size={180} level="M" /></div><strong>客户扫码查看实时进度</strong><p>无需登录，可查看订单基本信息与各节点进度</p><div className="share-url">{url}</div></div>
  </Dialog>;
}

function ScannerDialog({ open, orders, onClose, onFound }) {
  const videoRef = useRef(null);
  const controlsRef = useRef(null);
  const [manual, setManual] = useState('');
  const [cameraState, setCameraState] = useState('正在启动摄像头…');
  useEffect(() => {
    if (!open) return undefined;
    let alive = true;
    (async () => {
      try {
        const { BrowserQRCodeReader } = await import('@zxing/browser');
        const reader = new BrowserQRCodeReader();
        controlsRef.current = await reader.decodeFromVideoDevice(undefined, videoRef.current, (result) => {
          if (!alive || !result) return;
          const raw = result.getText();
          const id = raw.replace('ORDER:', '').split('#share/').pop();
          if (orders.some((order) => order.id === id)) onFound(id);
        });
        if (alive) setCameraState('将生产通知单上的二维码对准扫描框');
      } catch {
        if (alive) setCameraState('未获取摄像头权限，可使用下方单号查询');
      }
    })();
    return () => { alive = false; controlsRef.current?.stop?.(); controlsRef.current = null; };
  }, [open]);
  const submitManual = () => {
    const value = manual.trim().replace('ORDER:', '');
    if (orders.some((order) => order.id === value)) onFound(value);
    else alert('未找到该订单，请检查单号。');
  };
  return <Dialog open={open} onClose={onClose} title="扫描订单二维码" subtitle="识别生产通知单并进入进度登记" width="520px">
    <div className="scanner-box"><video ref={videoRef} muted playsInline /><div className="scan-corners"><i /><i /><i /><i /><span /></div><div className="camera-hint"><ScanLine size={17} />{cameraState}</div></div>
    <div className="or-divider"><span>或输入订单号</span></div>
    <div className="manual-scan"><input value={manual} onChange={(e) => setManual(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submitManual()} placeholder={`例如 ${orders[0]?.id || 'ORD-20261018-001'}`} /><Button icon={Search} onClick={submitManual}>查询</Button></div>
    <div className="demo-tip"><HelpCircle size={16} /><span>Demo 测试：可直接点击填入示例单号</span><button onClick={() => setManual(orders[0]?.id || '')}>使用示例</button></div>
  </Dialog>;
}

function ProgressPage({ data, setOrders, currentUser, showToast, initialOrderId, clearInitial }) {
  const [scanner, setScanner] = useState(false);
  const [selectedId, setSelectedId] = useState(initialOrderId || '');
  const [registerNode, setRegisterNode] = useState(null);
  useEffect(() => { if (initialOrderId) { setSelectedId(initialOrderId); clearInitial?.(); } }, [initialOrderId]);
  const order = data.orders.find((item) => item.id === selectedId);
  const sortedNodes = data.nodes.filter((n) => n.enabled).sort((a, b) => a.order - b.order);
  const openOrder = (id) => { setSelectedId(id); setScanner(false); showToast('已识别生产通知单'); };
  const saveProgress = (event) => {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const record = { nodeId: registerNode.id, node: registerNode.name, status: values.status, time: dateTime(), operator: currentUser.name, note: values.note };
    setOrders((orders) => orders.map((item) => item.id === order.id ? { ...item, status: item.status === '待审核' ? '生产中' : item.status, progress: [...item.progress.filter((p) => p.nodeId !== registerNode.id), record] } : item));
    setRegisterNode(null); showToast(`${registerNode.name}进度已登记`);
  };
  return <>
    <PageHeader title="生产进度登记" subtitle="扫描生产通知单，按岗位登记当前节点" actions={<Button icon={ScanLine} onClick={() => setScanner(true)}>扫码识别订单</Button>} />
    {!order ? <div className="scan-landing"><div className="scan-visual"><ScanLine size={50} /><span /></div><h2>扫描订单二维码</h2><p>通过生产通知单上的二维码快速识别订单，<br />并登记当前生产节点的处理情况。</p><Button icon={QrCode} onClick={() => setScanner(true)}>开始扫码</Button><div className="recent-orders"><strong>最近处理</strong>{data.orders.slice(0, 3).map((item) => <button key={item.id} onClick={() => setSelectedId(item.id)}><span>{item.id}<small>{item.customer}</small></span><StatusBadge value={item.status} /><ChevronRight size={17} /></button>)}</div></div>
      : <div className="progress-workspace">
        <div className="order-strip"><div><Button size="sm" variant="ghost" icon={ArrowLeft} onClick={() => setSelectedId('')}>返回</Button><span className="order-strip-code">{order.id}</span><StatusBadge value={order.status} /></div><Button size="sm" variant="secondary" icon={ScanLine} onClick={() => setScanner(true)}>重新扫码</Button></div>
        <div className="progress-layout"><section className="progress-main"><div className="progress-title"><div><span>客户订单</span><h2>{order.customer}</h2><p>{order.items.map((i) => `${i.name} ${Number(i.qty).toLocaleString()}${i.unit}`).join(' / ')}</p></div><div className="delivery-date"><CalendarDays size={18} /><span>交货日期<strong>{order.deliveryDate}</strong></span></div></div>
          <div className="section-title"><LayoutList size={18} /><span>进度节点</span><small>当前身份：{currentUser.role}</small></div>
          <div className="progress-timeline">{sortedNodes.map((node, index) => {
            const record = order.progress.find((p) => p.nodeId === node.id);
            const canEdit = !isQualityNode(node) && (currentUser.role === '系统管理员' || node.role === currentUser.role);
            const state = record?.status === '已完成' ? 'done' : record ? 'active' : 'pending';
            return <article className={`timeline-row ${state}`} key={node.id}><div className="timeline-rail"><div>{state === 'done' ? <Check size={16} /> : node.order}</div>{index < sortedNodes.length - 1 && <i />}</div><div className="timeline-content"><header><div><h3>{node.name}</h3><span>{node.description}</span></div><StatusBadge value={record?.status || '待登记'} /></header>{record && <div className="progress-record"><span><Clock3 size={15} />{record.time}</span><span><UserCog size={15} />{record.operator}</span><p>{record.note || '无备注'}</p></div>}<div className="timeline-footer"><span>负责角色：{node.role}</span><Button size="sm" variant={canEdit ? 'secondary' : 'ghost'} icon={Edit3} disabled={!canEdit} title={!canEdit ? isQualityNode(node) ? '请在质检管理中保存报告' : `仅${node.role}可登记` : ''} onClick={() => setRegisterNode(node)}>{isQualityNode(node) ? '由质检报告自动更新' : record ? '更新进度' : '登记进度'}</Button></div></div></article>;
          })}</div></section>
          <aside className="order-side"><h3>订单摘要</h3><dl><dt>业务员</dt><dd>{order.salesperson}</dd><dt>联系人</dt><dd>{order.contact}</dd><dt>生产工厂</dt><dd>{order.factory || '-'}</dd><dt>订单数量</dt><dd>{order.items.reduce((s, i) => s + Number(i.qty), 0).toLocaleString()} kg</dd></dl><div className="side-note"><strong>生产要求</strong><p>{order.remark || '无'}</p></div></aside>
        </div>
      </div>}
    <ScannerDialog open={scanner} orders={data.orders} onClose={() => setScanner(false)} onFound={openOrder} />
    <Dialog open={!!registerNode} onClose={() => setRegisterNode(null)} title={`登记节点：${registerNode?.name || ''}`} subtitle={`${order?.id || ''} · 操作人 ${currentUser.name}`} width="520px" footer={<><Button variant="secondary" onClick={() => setRegisterNode(null)}>取消</Button><Button icon={Save} type="submit" form="progress-form">确认登记</Button></>}>
      <form id="progress-form" className="form-grid one-col" onSubmit={saveProgress}><FormField label="进度状态" required><select name="status" defaultValue={order?.progress.find((p) => p.nodeId === registerNode?.id)?.status || '已完成'}><option>进行中</option><option>已完成</option></select></FormField><FormField label="进度说明" required><textarea name="note" rows="4" required defaultValue={order?.progress.find((p) => p.nodeId === registerNode?.id)?.note || ''} placeholder="填写完成数量、异常情况或下一步计划" /></FormField></form>
    </Dialog>
  </>;
}

function NodesPage({ nodes, setNodes, showToast }) {
  const [editing, setEditing] = useState(null);
  const sorted = [...nodes].sort((a, b) => a.order - b.order);
  const move = (node, direction) => {
    const index = sorted.findIndex((item) => item.id === node.id); const target = sorted[index + direction];
    if (!target || isQualityNode(node) || isQualityNode(target)) return;
    setNodes((old) => old.map((item) => item.id === node.id ? { ...item, order: target.order } : item.id === target.id ? { ...item, order: node.order } : item));
  };
  const save = (event) => {
    event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget));
    if (editing?.id && isQualityNode(editing)) return;
    if (editing.id) setNodes((old) => old.map((n) => n.id === editing.id ? { ...n, ...values } : n));
    else setNodes((old) => [...old, { ...values, id: `NODE-${crypto.randomUUID()}`, order: old.length, enabled: true }]);
    setEditing(null); showToast(editing.id ? '节点已更新' : '节点已新增');
  };
  const remove = (node) => { if (isQualityNode(node)) return; if (confirm(`确认删除节点“${node.name}”？`)) { setNodes((old) => old.filter((n) => n.id !== node.id).map((n, i) => ({ ...n, order: i + 1 }))); showToast('节点已删除'); } };
  return <>
    <PageHeader title="进度节点配置" subtitle="配置节点名称、说明、顺序与负责角色" actions={<Button icon={Plus} onClick={() => setEditing({})}>新增节点</Button>} />
    <div className="config-intro"><div><Settings2 size={22} /><span><strong>流程中共 {nodes.length} 个节点</strong><small>调整顺序后将同步影响进度登记与客户查询页</small></span></div></div>
    <div className="node-list">{sorted.map((node, index) => <article className={`node-card ${!node.enabled ? 'disabled' : ''}`} key={node.id}><div className="node-order">{node.order}</div><div className="node-body"><div><h3>{node.name}</h3><StatusBadge value={node.enabled ? '启用' : '停用'} /></div><p>{node.description}</p><span><UserCog size={15} />{node.role}</span></div><div className="node-actions">{isQualityNode(node) ? <span className="fixed-node-label">系统固定 · 报告保存后自动完成</span> : <><IconButton icon={ArrowUp} label="上移" disabled={index === 0} onClick={() => move(node, -1)} /><IconButton icon={ArrowDown} label="下移" disabled={index >= sorted.length - 2} onClick={() => move(node, 1)} /><label className="switch" title={node.enabled ? '停用' : '启用'}><input type="checkbox" checked={node.enabled} onChange={() => setNodes((old) => old.map((n) => n.id === node.id ? { ...n, enabled: !n.enabled } : n))} /><span /></label><IconButton icon={Edit3} label="编辑" onClick={() => setEditing(node)} /><IconButton icon={Trash2} label="删除" onClick={() => remove(node)} /></>}</div></article>)}</div>
    <Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing?.id ? '编辑进度节点' : '新增进度节点'} subtitle="节点将用于内部登记与客户进度展示" width="560px" footer={<><Button variant="secondary" onClick={() => setEditing(null)}>取消</Button><Button type="submit" form="node-form" icon={Save}>保存</Button></>}><form id="node-form" className="form-grid one-col" onSubmit={save}><FormField label="节点名称" required><input name="name" required defaultValue={editing?.name || ''} placeholder="例如：色样确认" /></FormField><FormField label="节点描述" required><textarea name="description" rows="3" required defaultValue={editing?.description || ''} /></FormField><FormField label="负责角色" required><select name="role" defaultValue={editing?.role || '生产跟单'}><option>业务员</option><option>生产跟单</option><option>质检员</option><option>仓管员</option></select></FormField></form></Dialog>
  </>;
}

function QualityPage({ data, inspections, setInspections, showToast }) {
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(undefined);
  const [detail, setDetail] = useState(null);
  const filtered = inspections.filter((item) => [item.id, item.orderId, item.batch, item.inspector].some((v) => v.toLowerCase().includes(search.toLowerCase())));
  const save = (event) => {
    event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget));
    values.sampleQty = Number(values.sampleQty); values.attachment = editing?.attachment || '0张'; values.updatedAt = dateTime();
    if (editing?.id) setInspections((old) => old.map((i) => i.id === editing.id ? { ...i, ...values } : i));
    else setInspections((old) => [{ ...values, id: `QC-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${String(old.length + 1).padStart(3, '0')}` }, ...old]);
    setEditing(undefined); showToast(editing?.id ? '质检记录已更新' : '质检记录已创建');
  };
  const stats = [
    ['质检批次', inspections.length],
    ['检验合格', inspections.filter((i) => i.result === '合格').length],
    ['待复检', inspections.filter((i) => i.result === '待复检').length],
    ['合格率', `${inspections.length ? Math.round(inspections.filter((i) => i.result === '合格').length / inspections.length * 100) : 0}%`],
  ];
  return <>
    <PageHeader title="质检管理" subtitle="针对订单记录面料检验数据、问题与处置结论" actions={<Button icon={Plus} onClick={() => setEditing(null)}>新建质检记录</Button>} />
    <div className="quality-stats">{stats.map(([label, value], index) => <div key={label}><i className={`qc-dot qc-${index}`} /> <span>{label}<strong>{value}</strong></span></div>)}</div>
    <div className="content-panel"><div className="toolbar"><SearchField value={search} onChange={setSearch} placeholder="搜索质检单、订单、批次或质检员" /><span className="record-count">共 {filtered.length} 条记录</span></div><div className="table-wrap"><table><thead><tr><th>质检单号</th><th>订单号</th><th>检验批次</th><th>检验日期</th><th>质检员</th><th>克重 / 幅宽</th><th>色差</th><th>检验结论</th><th className="sticky-action">操作</th></tr></thead><tbody>{filtered.map((item) => <tr key={item.id}><td><button className="link-button" onClick={() => setDetail(item)}>{item.id}</button></td><td>{item.orderId}</td><td><span className="cell-primary">{item.batch}</span><small>抽检 {item.sampleQty} 匹</small></td><td>{item.date}</td><td>{item.inspector}</td><td>{item.weight} / {item.width}</td><td>{item.colorGrade}</td><td><StatusBadge value={item.result} /></td><td className="sticky-action table-actions"><IconButton icon={Eye} label="查看" onClick={() => setDetail(item)} /><IconButton icon={Edit3} label="编辑" onClick={() => setEditing(item)} /></td></tr>)}</tbody></table>{!filtered.length && <EmptyState icon={ClipboardCheck} />}</div></div>
    <InspectionEditor open={editing !== undefined} inspection={editing} orders={data.orders} onClose={() => setEditing(undefined)} onSave={save} />
    <InspectionDetail open={!!detail} inspection={detail} order={data.orders.find((o) => o.id === detail?.orderId)} onClose={() => setDetail(null)} />
  </>;
}

function InspectionEditor({ open, inspection, orders, onClose, onSave }) {
  return <Dialog open={open} onClose={onClose} title={inspection ? '编辑质检记录' : '新建质检记录'} subtitle="记录订单批次的抽检数据与处置结论" width="780px" footer={<><Button variant="secondary" onClick={onClose}>取消</Button><Button icon={Save} type="submit" form="inspection-form">保存质检记录</Button></>}>
    <form id="inspection-form" className="form-grid three-col" onSubmit={onSave}>
      <FormField label="关联订单" required wide><select name="orderId" required defaultValue={inspection?.orderId || ''}><option value="">请选择订单</option>{orders.map((o) => <option key={o.id} value={o.id}>{o.id} · {o.customer}</option>)}</select></FormField>
      <FormField label="检验批次" required><input name="batch" required defaultValue={inspection?.batch || ''} placeholder="例：A26102701" /></FormField><FormField label="检验日期" required><input type="date" name="date" required defaultValue={inspection?.date || new Date().toISOString().slice(0, 10)} /></FormField><FormField label="质检员" required><input name="inspector" required defaultValue={inspection?.inspector || '苏敏'} /></FormField>
      <FormField label="抽检数量（匹）" required><input type="number" min="1" name="sampleQty" required defaultValue={inspection?.sampleQty || 10} /></FormField><FormField label="实测克重" required><input name="weight" required defaultValue={inspection?.weight || ''} placeholder="例：180g/m²" /></FormField><FormField label="实测幅宽" required><input name="width" required defaultValue={inspection?.width || ''} placeholder="例：185cm" /></FormField>
      <FormField label="色差等级" required><select name="colorGrade" defaultValue={inspection?.colorGrade || '4级'}><option>5级</option><option>4-5级</option><option>4级</option><option>3-4级</option><option>3级以下</option></select></FormField><FormField label="缩水率"><input name="shrinkage" defaultValue={inspection?.shrinkage || ''} placeholder="例：2.5%" /></FormField><FormField label="外观情况"><select name="appearance" defaultValue={inspection?.appearance || '合格'}><option>合格</option><option>轻微折痕</option><option>色花</option><option>缺纱</option><option>破洞</option></select></FormField><FormField label="检验结论" required><select name="result" defaultValue={inspection?.result || '合格'}><option>合格</option><option>待复检</option><option>不合格</option></select></FormField>
      <FormField label="质量问题" wide><textarea name="issues" rows="3" defaultValue={inspection?.issues || '无'} placeholder="记录缺陷类型、位置与数量" /></FormField><FormField label="处置措施" wide><textarea name="action" rows="3" defaultValue={inspection?.action || '正常入库'} placeholder="例：返工、降级、重新定型" /></FormField><FormField label="备注" wide><textarea name="remark" rows="2" defaultValue={inspection?.remark || ''} /></FormField>
      <div className="upload-box field-wide"><ImagePlus size={23} /><span><strong>现场图片</strong><small>Demo 中保留上传入口，可选 JPG / PNG</small></span><Button type="button" size="sm" variant="secondary">选择图片</Button></div>
    </form>
  </Dialog>;
}

function InspectionDetail({ open, inspection, order, onClose }) {
  if (!inspection) return null;
  const fields = [['检验批次', inspection.batch], ['检验日期', inspection.date], ['质检员', inspection.inspector], ['抽检数量', `${inspection.sampleQty} 匹`], ['克重', inspection.weight], ['幅宽', inspection.width], ['色差等级', inspection.colorGrade], ['缩水率', inspection.shrinkage], ['外观', inspection.appearance], ['附件', inspection.attachment]];
  return <Dialog open={open} onClose={onClose} title="质检记录详情" subtitle={inspection.id} width="720px" footer={<Button onClick={onClose}>关闭</Button>}><div className={`inspection-verdict ${inspection.result === '合格' ? 'pass' : 'review'}`}>{inspection.result === '合格' ? <BadgeCheck size={32} /> : <AlertTriangle size={32} />}<span><small>检验结论</small><strong>{inspection.result}</strong></span></div><div className="detail-order"><span>关联订单</span><strong>{inspection.orderId}</strong><small>{order?.customer}</small></div><div className="inspection-grid">{fields.map(([label, value]) => <div key={label}><span>{label}</span><strong>{value || '-'}</strong></div>)}</div><div className="inspection-notes"><div><strong>质量问题</strong><p>{inspection.issues}</p></div><div><strong>处置措施</strong><p>{inspection.action}</p></div><div><strong>备注</strong><p>{inspection.remark || '-'}</p></div></div></Dialog>;
}

function EmployeesPage({ employees, setEmployees, roles, showToast }) {
  const [search, setSearch] = useState(''); const [editing, setEditing] = useState(null);
  const filtered = employees.filter((item) => Object.values(item).some((v) => String(v).toLowerCase().includes(search.toLowerCase())));
  const save = (event) => { event.preventDefault(); const values = Object.fromEntries(new FormData(event.currentTarget)); if (editing.id) setEmployees((old) => old.map((e) => e.id === editing.id ? { ...e, ...values } : e)); else setEmployees((old) => [...old, { ...values, id: `EMP-${String(old.length + 1).padStart(3, '0')}` }]); setEditing(null); showToast('员工资料已保存'); };
  return <><PageHeader title="员工管理" subtitle="管理员工档案、所属部门与系统角色" actions={<Button icon={Plus} onClick={() => setEditing({})}>新增员工</Button>} /><div className="content-panel"><div className="toolbar"><SearchField value={search} onChange={setSearch} placeholder="搜索工号、姓名、部门或角色" /><span className="record-count">共 {filtered.length} 名员工</span></div><div className="table-wrap"><table><thead><tr><th>工号</th><th>员工</th><th>所属部门</th><th>角色</th><th>联系电话</th><th>状态</th><th className="sticky-action">操作</th></tr></thead><tbody>{filtered.map((employee) => <tr key={employee.id}><td>{employee.code}</td><td><div className="employee-cell"><span>{employee.name.slice(-2)}</span><strong>{employee.name}</strong></div></td><td>{employee.department}</td><td><span className="role-tag"><ShieldCheck size={14} />{employee.role}</span></td><td>{employee.phone}</td><td><StatusBadge value={employee.status} /></td><td className="sticky-action table-actions"><IconButton icon={Edit3} label="编辑" onClick={() => setEditing(employee)} /></td></tr>)}</tbody></table></div></div><Dialog open={editing !== null} onClose={() => setEditing(null)} title={editing?.id ? '编辑员工' : '新增员工'} width="600px" footer={<><Button variant="secondary" onClick={() => setEditing(null)}>取消</Button><Button icon={Save} type="submit" form="employee-form">保存</Button></>}><form id="employee-form" className="form-grid" onSubmit={save}><FormField label="工号" required><input name="code" required defaultValue={editing?.code || `E${String(employees.length + 1).padStart(3, '0')}`} /></FormField><FormField label="姓名" required><input name="name" required defaultValue={editing?.name || ''} /></FormField><FormField label="所属部门" required><select name="department" defaultValue={editing?.department || '生产部'}><option>管理部</option><option>业务部</option><option>生产部</option><option>品质部</option><option>仓储部</option></select></FormField><FormField label="系统角色" required><select name="role" defaultValue={editing?.role || '生产跟单'}>{roles.map((r) => <option key={r.name}>{r.name}</option>)}</select></FormField><FormField label="联系电话"><input name="phone" defaultValue={editing?.phone || ''} /></FormField><FormField label="在职状态"><select name="status" defaultValue={editing?.status || '在职'}><option>在职</option><option>离职</option></select></FormField></form></Dialog></>;
}

function RolesPage({ roles, setRoles, showToast }) {
  const [selected, setSelected] = useState(roles[0]?.name); const role = roles.find((r) => r.name === selected) || roles[0];
  const has = (permission) => role?.permissions.includes('all') || role?.permissions.includes(permission);
  const toggle = (permission) => {
    if (role.permissions.includes('all')) return;
    setRoles((old) => old.map((r) => r.name === role.name ? { ...r, permissions: has(permission) ? r.permissions.filter((p) => p !== permission) : [...r.permissions, permission] } : r));
  };
  return <><PageHeader title="角色与权限" subtitle="按模块与功能配置员工的系统访问权限" actions={<Button icon={Save} onClick={() => showToast('角色权限已保存')}>保存权限</Button>} /><div className="role-layout"><aside className="role-list"><header><strong>角色列表</strong><IconButton icon={Plus} label="新增角色" /></header>{roles.map((item) => <button className={selected === item.name ? 'active' : ''} key={item.name} onClick={() => setSelected(item.name)}><span><strong>{item.name}</strong><small>{item.description}</small></span><em>{item.count}人</em></button>)}</aside><section className="permission-panel"><header><div><span className="role-icon"><ShieldCheck size={22} /></span><span><h2>{role.name}</h2><p>{role.description}</p></span></div><StatusBadge value="启用" /></header>{role.permissions.includes('all') && <div className="admin-notice"><BadgeCheck size={18} />系统管理员默认拥有全部权限，不可取消。</div>}<div className="permission-groups">{permissionGroups.map((group) => <div className="permission-group" key={group.group}><div><strong>{group.group}</strong><button onClick={() => group.items.forEach(([key]) => !has(key) && toggle(key))} disabled={role.permissions.includes('all')}>全选</button></div><section>{group.items.map(([key, label]) => <label key={key}><input type="checkbox" checked={has(key)} disabled={role.permissions.includes('all')} onChange={() => toggle(key)} /><span><Check size={14} /></span>{label}</label>)}</section></div>)}</div></section></div></>;
}


export default function App() {
  const { data, update, reset } = usePersistentData();
  const [page, setPage] = useState('orders');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNav, setMobileNav] = useState(false);
  const [toast, setToast] = useState('');
  const [progressOrder, setProgressOrder] = useState('');
  const [currentEmployeeId, setCurrentEmployeeId] = useState('EMP-001');
  const currentUser = data.employees.find((employee) => employee.id === currentEmployeeId) || data.employees[0];
  const shareId = location.hash.startsWith('#share/') ? decodeURIComponent(location.hash.slice(7)) : null;
  const [hash, setHash] = useState(location.hash);
  useEffect(() => { const listener = () => setHash(location.hash); addEventListener('hashchange', listener); return () => removeEventListener('hashchange', listener); }, []);
  const actualShareId = hash.startsWith('#share/') ? decodeURIComponent(hash.slice(7)) : shareId;
  const showToast = (message) => { setToast(message); window.clearTimeout(showToast.timer); showToast.timer = window.setTimeout(() => setToast(''), 2200); };
  const navigate = (key) => { setPage(key); setMobileNav(false); if (location.hash) history.replaceState(null, '', location.pathname); };
  const openProgress = (orderId) => { setProgressOrder(orderId); navigate('progress'); };
  if (actualShareId) return <SharedOrderPage order={data.orders.find((o) => o.id === actualShareId)} nodes={data.nodes} inspections={data.inspections} employees={data.employees} />;

  let content;
  if (masterConfigs[page]) content = <MasterDataPage type={page} rows={data[page]} setRows={(value) => update(page, value)} showToast={showToast} />;
  else if (page === 'orders') content = <OrdersPage data={data} setOrders={(value) => update('orders', value)} showToast={showToast} onOpenProgress={openProgress} />;
  else if (page === 'progress') content = <ProgressPage data={data} setOrders={(value) => update('orders', value)} currentUser={currentUser} showToast={showToast} initialOrderId={progressOrder} clearInitial={() => setProgressOrder('')} />;
  else if (page === 'nodes') content = <NodesPage nodes={data.nodes} setNodes={(value) => update('nodes', value)} showToast={showToast} />;
  else if (page === 'quality') content = <QualityPage data={data} inspections={data.inspections} setInspections={(value) => update('inspections', value)} showToast={showToast} />;
  else if (page === 'employees') content = <EmployeesPage employees={data.employees} setEmployees={(value) => update('employees', value)} roles={data.roles} showToast={showToast} />;
  else if (page === 'roles') content = <RolesPage roles={data.roles} setRoles={(value) => update('roles', value)} showToast={showToast} />;

  return <div className={`app-shell ${sidebarOpen ? '' : 'sidebar-collapsed'}`}>
    <aside className={`sidebar ${mobileNav ? 'mobile-open' : ''}`}><div className="brand"><span className="brand-mark"><FlaskConical size={24} /></span><div><strong>创新精细化工</strong><small>生产协同平台</small></div><IconButton icon={X} label="关闭导航" className="mobile-close" onClick={() => setMobileNav(false)} /></div><nav>{navGroups.map((group) => <section key={group.label}><h3>{group.label}</h3>{group.items.map((item) => { const Icon = item.icon; return <button key={item.key} className={page === item.key ? 'active' : ''} onClick={() => navigate(item.key)} title={!sidebarOpen ? item.label : ''}><Icon size={19} /><span>{item.label}</span>{page === item.key && <i />}</button>; })}</section>)}</nav><div className="sidebar-footer"><button onClick={reset} title="重置 Demo 数据"><RotateCcw size={17} /><span>重置 Demo 数据</span></button><div className="company-stamp"><span>CX</span><p><strong>广东创新</strong><small>Fine Chemical</small></p></div></div></aside>
    {mobileNav && <div className="mobile-overlay" onClick={() => setMobileNav(false)} />}
    <header className="topbar"><div className="topbar-left"><IconButton icon={Menu} label="打开导航" className="mobile-menu" onClick={() => setMobileNav(true)} /><IconButton icon={sidebarOpen ? PanelLeftClose : PanelLeftOpen} label={sidebarOpen ? '收起导航' : '展开导航'} className="desktop-sidebar-toggle" onClick={() => setSidebarOpen(!sidebarOpen)} /><div className="breadcrumb"><span>工作台</span><ChevronRight size={15} /><strong>{pageTitles[page]}</strong></div></div><div className="topbar-right"><div className="role-switch"><span>演示身份</span><select value={currentEmployeeId} onChange={(e) => setCurrentEmployeeId(e.target.value)}>{data.employees.filter((e) => e.status === '在职').map((e) => <option key={e.id} value={e.id}>{e.name} · {e.role}</option>)}</select></div><button className="profile"><span>{currentUser.name.slice(-2)}</span><p><strong>{currentUser.name}</strong><small>{currentUser.role}</small></p><ChevronDown size={16} /></button></div></header>
    <main className="main-content">{content}</main>
    {toast && <div className="toast"><CheckCircle2 size={19} />{toast}</div>}
  </div>;
}
