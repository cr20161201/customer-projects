import { cloneElement, useEffect, useId, useRef, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Check, Clock3, FlaskConical, ShieldCheck, ChevronDown, FileText, Factory, ClipboardCheck, PackageCheck, Search, Plus } from 'lucide-react';
import { canOperate, canReset, canStart, completed, displayTime, fieldId, makeOrder, nodeKey, nodeStatus, timestamp } from './demoFlow';

const today = () => new Date().toLocaleDateString('sv-SE', { timeZone: 'Asia/Shanghai' });
const blankLine = () => ({ id: fieldId(), factoryId: '', materialId: '', color: '', qty: '', price: '' });

function Field({ label, children }) {
  const id = useId();
  return <div className="form-field"><label htmlFor={id}>{label}</label>{cloneElement(children, { id })}</div>;
}

function Action({ children, ...props }) {
  return <button className="button button-primary cx-action" {...props}>{children}</button>;
}

function OrderForm({ order, data, actor, restricted, canEditLimited, onSave, onCancel }) {
  const [items, setItems] = useState(() => order?.items || [blankLine()]);
  const [error, setError] = useState('');
  const patch = (id, key, value) => setItems((lines) => lines.map((line) => line.id === id
    ? { ...line, [key]: value, ...(key === 'materialId' ? { color: data.materials.find((m) => m.id === value)?.color || '' } : {}) } : line));
  function submit(event) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (order?.closed || order?.finished) return setError('订单已结束。');
    if (restricted) {
      if (!canEditLimited) return setError('当前状态下核心字段已锁定。');
      return onSave({ ...order, ...fields });
    }
    if (fields.deliveryDate < fields.orderDate) return setError('交货日期不能早于下单日期。');
    const normalized = items.map((line) => {
      const material = data.materials.find((m) => m.id === line.materialId);
      return { ...line, color: line.color.trim(), factory: data.factories.find((f) => f.id === line.factoryId)?.name,
        material: material?.name, code: material?.code, unit: material?.unit };
    });
    if (normalized.some((line) => !line.factory || !line.material || !line.color || Number(line.qty) <= 0 ||
      (line.unit === '匹' && !Number.isInteger(Number(line.qty))))) return setError('请填写完整的工厂、面料、颜色和有效数量。');
    const keys = normalized.map((line) => JSON.stringify([line.factoryId, line.materialId, line.color]));
    if (new Set(keys).size !== keys.length) return setError('同一工厂、面料和颜色的明细不可重复。');
    const customer = data.customers.find((row) => row.id === fields.customerId);
    onSave(makeOrder({ ...fields, customer: customer.name, items: normalized }, data.nodes, actor, order));
  }
  return <form className="cx-panel cx-editor" onSubmit={submit} aria-label="订单表单">
    <div className="cx-form-heading"><span>订单资料</span><h2>{order ? '编辑订单' : '新建订单'}</h2><p>填写客户信息，按面料分配生产工厂</p></div>
    {!restricted && <><section className="cx-form-section"><h3>01 · 基础信息</h3><div className="cx-grid">
      <Field label="客户"><select name="customerId" required defaultValue={order?.customerId || ''}><option value="">选择客户</option>{data.customers.filter((row) => row.status !== '停用' || row.id === order?.customerId).map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></Field>
      <Field label="负责业务员"><select name="salesperson" defaultValue={order?.salesperson || actor.name} required>{data.employees.filter((row) => row.status === '在职').map((row) => <option key={row.id}>{row.name}</option>)}</select></Field>
      <Field label="下单日期"><input name="orderDate" type="date" defaultValue={order?.orderDate || today()} max={today()} required /></Field>
      <Field label="交货日期"><input name="deliveryDate" type="date" defaultValue={order?.deliveryDate} required /></Field>
    </div></section>
    <section className="cx-form-section"><div className="cx-section-title"><h3>02 · 面料明细</h3><span>{items.length} 条明细</span></div>
    {items.map((line, index) => <fieldset className="cx-grid cx-line" key={line.id}><legend>明细 {index + 1}</legend>
      <Field label="生产工厂"><select value={line.factoryId} required onChange={(e) => patch(line.id, 'factoryId', e.target.value)}><option value="">选择工厂</option>{data.factories.filter((row) => row.status !== '停用' || row.id === line.factoryId).map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></Field>
      <Field label="面料"><select value={line.materialId} required onChange={(e) => patch(line.id, 'materialId', e.target.value)}><option value="">选择面料</option>{data.materials.filter((row) => row.status !== '停用' || row.id === line.materialId).map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></Field>
      <Field label="颜色"><input value={line.color} required onChange={(e) => patch(line.id, 'color', e.target.value)} /></Field>
      <Field label={'数量 ' + (data.materials.find((m) => m.id === line.materialId)?.unit || '')}><input type="number" step="0.001" min="0.001" value={line.qty} required onChange={(e) => patch(line.id, 'qty', e.target.value)} /></Field>
      <Field label="单价（选填）"><input type="number" min="0" step="0.0001" value={line.price} onChange={(e) => patch(line.id, 'price', e.target.value)} /></Field>
      {items.length > 1 && <button type="button" onClick={() => setItems((lines) => lines.filter((item) => item.id !== line.id))}>删除明细</button>}
    </fieldset>)}
    <button type="button" onClick={() => setItems((lines) => [...lines, blankLine()])}>＋ 添加面料明细</button></section></>}
    <section className="cx-form-section"><h3>{restricted ? '补充说明' : '03 · 补充说明'}</h3><div className="cx-contact-grid"><Field label="联系人"><input name="contact" defaultValue={order?.contact} /></Field>
    <Field label="联系电话"><input name="phone" defaultValue={order?.phone} /></Field>
    <Field label="内部备注"><textarea name="internalNote" defaultValue={order?.internalNote} /></Field>
    <Field label="生产要求"><textarea name="remark" defaultValue={order?.remark} /></Field>
    </div></section>{error && <p role="alert">{error}</p>}
    <div className="cx-actions cx-form-footer"><Action>保存订单</Action><button type="button" onClick={onCancel}>取消</button></div>
  </form>;
}

function imagePreview(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = reject;
    reader.onload = () => {
      const image = new Image();
      image.onerror = reject;
      image.onload = () => {
        const ratio = Math.min(1, 1000 / Math.max(image.width, image.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * ratio));
        canvas.height = Math.max(1, Math.round(image.height * ratio));
        canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.65));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function Inspection({ order, line, actor, mobile, editable, onSave, onClose }) {
  const record = order.inspections[line.id];
  const [images, setImages] = useState(record?.images || []);
  const [zoom, setZoom] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const locked = !editable || record?.result === '通过';
  async function addImages(event) {
    const files = [...event.target.files];
    event.target.value = '';
    if (images.length + files.length > 9 || files.some((file) => !['image/jpeg', 'image/png'].includes(file.type) || file.size > 20 * 1024 * 1024)) {
      return setError('最多上传 9 张 JPG 或 PNG 图片，单张不超过 20 MB。');
    }
    setLoading(true);
    try {
      const additions = await Promise.all(files.map(imagePreview));
      setImages((previous) => [...previous, ...additions]);
      setError('');
    } catch {
      setError('图片无法读取，请重新选择。');
    } finally {
      setLoading(false);
    }
  }
  return <form className="cx-panel cx-inspection-form" aria-label="质检报告" onSubmit={(event) => {
    event.preventDefault();
    if (locked || loading) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    onSave({ ...order, inspections: { ...order.inspections, [line.id]: { ...fields, images, operator: actor.name, at: timestamp() } } }, '保存质检报告');
    onClose();
  }}>
    <div className="cx-form-heading"><span>质量管理 / 面料报告</span><h2>面料质检报告</h2></div><div className="cx-report-context"><div><span>生产工厂</span><strong>{line.factory}</strong></div><div><span>面料 / 颜色</span><strong>{line.material} · {line.color}</strong></div></div>
    {record && <p className="cx-muted">最近操作：{record.operator} · {displayTime(record.at)}</p>}
    <h3 className="cx-section-heading">检验结果</h3><Field label="检验结论"><select name="result" defaultValue={record?.result || ''} disabled={locked} required><option value="">请选择</option><option>通过</option><option>不通过</option></select></Field>
    <Field label="文字说明"><textarea name="note" maxLength="2000" defaultValue={record?.note} readOnly={locked} /></Field>
    <div className="cx-section-title"><h3>报告图片</h3><span>{images.length} / 9 张</span></div>
    {!locked && <div className="cx-grid cx-upload-area">
      <Field label="选择图片"><input type="file" multiple accept="image/jpeg,image/png" onChange={addImages} disabled={loading} /></Field>
      {mobile && <Field label="拍照上传"><input type="file" accept="image/*" capture="environment" onChange={addImages} disabled={loading} /></Field>}
    </div>}
    {!images.length && <p className="cx-empty-inline">{locked ? '未上传报告图片' : '尚未选择图片，可上传 JPG、PNG；单张不超过20MB。'}</p>}
    <div className="cx-photos">{images.map((src, index) => <div key={index}><button type="button" onClick={() => setZoom(src)} aria-label={`放大图片 ${index + 1}`}><img src={src} alt={`质检图片 ${index + 1}`} /></button>
      {!locked && <button type="button" onClick={() => setImages(images.filter((_, i) => i !== index))}>移除</button>}</div>)}</div>
    {zoom && <div className="cx-overlay" role="dialog" aria-label="图片预览"><button type="button" onClick={() => setZoom('')}>关闭预览</button><img src={zoom} alt="质检报告大图" /></div>}
    {error && <p role="alert">{error}</p>}
    <div className="cx-actions">{!locked && <Action disabled={loading}>保存质检报告</Action>}<button type="button" onClick={onClose}>返回订单</button></div>
  </form>;
}

function Shipping({ order, onSave, onClose }) {
  const [error, setError] = useState('');
  const node = order.flow.find((item) => item.id === 'shipping');
  const index = order.flow.indexOf(node);
  const previous = order.flow[index - 1];
  const pending = previous?.scope === 'factory'
    ? order.factoryOrders.filter((factory) => nodeStatus(order, previous, factory.id) !== '已完成') : [];
  const unpassed = previous?.id === 'quality'
    ? order.items.filter((line) => order.inspections[line.id]?.result !== '通过') : [];
  return <form className="cx-panel cx-shipping-form" aria-label="整单发货表单" onSubmit={(event) => {
    event.preventDefault();
    if (!canStart(order, node, null)) return setError(pending.length ? '以下工厂尚未完成' + previous.name + '：' + pending.map((factory) => factory.name).join('、') : '发货条件尚未满足。');
    if (unpassed.length) return setError('质检尚未通过：' + unpassed.map((line) => [line.factory, line.material, line.color].join(' · ')).join('、'));
    if (nodeStatus(order, node) === '已完成') return setError('订单已有有效发货记录。');
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (!/^[a-zA-Z0-9 /-]{1,100}$/.test(fields.tracking.trim())) return setError('请输入有效运单号。');
    onSave({ ...order, shipment: { ...fields, tracking: fields.tracking.trim(), id: order.shipment?.id || fieldId(), at: timestamp() },
      states: { ...order.states, shipping: { ...order.states.shipping, status: '已完成', completedAt: timestamp() } } }, '提交整单发货');
    onClose();
  }}>
    <div className="cx-form-heading"><span>订单交付 / 整单发货</span><h2>整单发货</h2><p>{order.id}</p></div>
    {previous?.scope === 'factory' && <section className="cx-shipping-readiness"><h3>{previous.name}状态</h3><ul className="cx-status-list">{order.factoryOrders.map((factory) => <li key={factory.id}>{factory.name}<span className="cx-status" data-status={nodeStatus(order, previous, factory.id)}>{nodeStatus(order, previous, factory.id)}</span></li>)}</ul></section>}
    <h3 className="cx-section-heading">运输信息</h3><div className="cx-grid">
      <Field label="运单号"><input name="tracking" defaultValue={order.shipment?.tracking} required maxLength="100" /></Field>
      <Field label="承运商"><input name="carrier" defaultValue={order.shipment?.carrier} maxLength="100" /></Field>
      <Field label="实际发货日期"><input name="shipDate" type="date" min={order.orderDate} max={today()} defaultValue={order.shipment?.shipDate || today()} required /></Field>
    </div>
    <Field label="发货备注"><textarea name="note" maxLength="2000" defaultValue={order.shipment?.note} /></Field>
    {error && <p role="alert">{error}</p>}
    <div className="cx-actions cx-form-footer"><Action>提交发货</Action><button type="button" onClick={onClose}>返回订单</button></div>
  </form>;
}

function PrintOrder({ order, factory, onPrint, onClose }) {
  const items = order.items.filter((line) => line.factoryId === factory.factoryId);
  return <article className="cx-panel cx-print">
    <div className="cx-actions cx-no-print"><Action onClick={() => { onPrint(); window.print(); }}>打印</Action><button onClick={onClose}>返回订单</button></div>
    <div className="cx-print-head"><div><p>广东创新精细化工实业有限公司</p><h2>生产通知单</h2><p>{order.id} · {factory.name}</p></div><QRCodeSVG value={'ORDER:' + order.id + '/' + (factory.noticeId ?? factory.id)} size={90} /></div>
    <p className="cx-print-meta">客户：{order.customer}　交货日期：{order.deliveryDate}　负责业务员：{order.salesperson}</p>
    <table><thead><tr><th>面料编码</th><th>品名</th><th>颜色</th><th>数量</th><th>单位</th></tr></thead><tbody>{items.map((line) => <tr key={line.id}><td>{line.code}</td><td>{line.material}</td><td>{line.color}</td><td>{line.qty}</td><td>{line.unit}</td></tr>)}</tbody></table>
    <p className="cx-print-requirement">生产要求：{order.remark || '无补充要求'}</p><div className="cx-print-signatures"><span>制单：____________</span><span>生产确认：____________</span><span>审核：____________</span></div>
  </article>;
}

export function OrderWork({ order, data, actor, mobile = false, mobileMode, save, onBack, log, scannedFactory, onEdit }) {
  const [view, setView] = useState('');
  const [factoryId, setFactoryId] = useState(scannedFactory || order.factoryOrders[0]?.id);
  const [lineId, setLineId] = useState('');
  const [noteKey, setNoteKey] = useState('');
  const [note, setNote] = useState('');
  const [startKey, setStartKey] = useState('');
  const [qualityError, setQualityError] = useState(null);
  const [printFactoryId, setPrintFactoryId] = useState('');
  useEffect(() => { window.scrollTo(0, 0); }, [view]);
  const factory = order.factoryOrders.find((row) => row.id === factoryId) || order.factoryOrders[0];
  const item = order.items.find((row) => row.id === lineId);
  const last = order.flow.at(-1);
  const quality = order.flow.find((node) => node.id === 'quality');
  const shipping = order.flow.find((node) => node.id === 'shipping');
  const previousShipping = shipping && order.flow[order.flow.indexOf(shipping) - 1];
  const earlyShipping = previousShipping?.scope === 'factory' && order.factoryOrders.some((row) => nodeStatus(order, previousShipping, row.id) === '已完成');
  const startPermission = actor.role === '系统管理员' || order.creatorId === actor.id;
  const canViewQuality = actor.role === '系统管理员' || data.roles.find((role) => role.name === actor.role)?.permissions.includes('quality');
  const canUseOrderMenu = actor.role === '系统管理员' || data.roles.find((role) => role.name === actor.role)?.permissions.includes('orders');
  function changeNode(node, target, status, expectedAt) {
    const key = nodeKey(node, target);
    const before = order.states[key] || {};
    if (!canOperate(data, actor, node) || (status === '未开始' ? !canReset(order, node, target) : !canStart(order, node, target))) return;
    if (node.id === 'quality' && status === '已完成') {
      const selectedFactory = order.factoryOrders.find((row) => row.id === target);
      const missing = order.items.filter((line) => line.factoryId === selectedFactory?.factoryId && !order.inspections[line.id]?.result);
      if (missing.length) {
        setQualityError({ key, lines: missing.map((line) => line.material + ' · ' + line.color).join('、') });
        return;
      }
    }
    setQualityError(null);
    const at = timestamp();
    const next = { status, note: noteKey === key ? note.trim() : before.note, operator: actor.name, at,
      startedAt: status === '未开始' ? null : status === '进行中' ? before.startedAt || at : before.startedAt,
      completedAt: status === '已完成' ? at : null,
      expectedAt: status === '未开始' ? null : expectedAt ?? before.expectedAt };
    save({ ...order, states: { ...order.states, [key]: next } }, node.name + '：' + (before.status || '未开始') + ' → ' + status);
    setStartKey('');
    setNoteKey('');
    setNote('');
  }
  function nodeCard(node, target) {
    const key = nodeKey(node, target);
    const status = nodeStatus(order, node, target);
    const canAct = canOperate(data, actor, node) && (!mobile || mobileMode === (node.id === 'quality' ? 'quality' : 'progress'));
    const active = canAct && canStart(order, node, target);
    const progress = node.id !== 'review' && node.id !== 'quality';
    return <article key={key} className="cx-node cx-work-node" data-status={status}>
      <div className="cx-node-head"><strong>{node.name}</strong><span className="cx-status" data-status={status}>{status}</span></div>
      {order.states[key]?.at && <small>{order.states[key].operator} · {displayTime(order.states[key].at)}</small>}
      {order.states[key]?.expectedAt && <p>预计完成：{displayTime(order.states[key].expectedAt)}</p>}
      {startKey === key && <form className="cx-actions" onSubmit={(event) => {
        event.preventDefault();
        const value = new FormData(event.currentTarget).get('expectedAt');
        changeNode(node, target, '进行中', value ? new Date(value + '+08:00').toISOString() : null);
      }}><Field label="预计完成时间（北京时间）"><input name="expectedAt" type="datetime-local" min={new Date(Date.now() + 8 * 3600000).toISOString().slice(0, 16)} /></Field><Action>确认开始</Action><button type="button" onClick={() => setStartKey('')}>取消</button></form>}
      {qualityError?.key === key && <p role="alert">请先提交以下面料的质检单：{qualityError.lines}</p>}
      {order.states[key]?.note && <p>{order.states[key].note}</p>}
      {noteKey === key && <Field label="生产进展"><textarea value={note} onChange={(e) => setNote(e.target.value)} /></Field>}
      <div className="cx-actions">
        {active && status === '未开始' && <button onClick={() => setStartKey(key)}>开始{node.name}</button>}
        {active && status !== '已完成' && <Action onClick={() => changeNode(node, target, '已完成')}>{node.id === 'review' ? '审核成功' : '确认' + node.name + '完成'}</Action>}
        {active && status !== '已完成' && !progress && status !== '失败' && <button className="cx-danger" onClick={() => changeNode(node, target, '失败')}>标记{node.name}失败</button>}
        {active && progress && status === '进行中' && (noteKey === key
          ? <button disabled={!note.trim()} onClick={() => changeNode(node, target, '进行中')}>保存进展</button>
          : <button onClick={() => { setNoteKey(key); setNote(order.states[key]?.note || ''); }}>登记进展</button>)}
        {canAct && status !== '未开始' && canReset(order, node, target) && <button className="cx-quiet" onClick={() => changeNode(node, target, '未开始')}>改回未开始</button>}
        {canAct && progress && status === '已完成' && canReset(order, node, target) && <button onClick={() => setStartKey(key)}>改为进行中</button>}
      </div>
    </article>;
  }
  if (view === 'inspection' && item) return <Inspection key={item.id} order={order} line={item} actor={actor} mobile={mobile} editable={quality && canOperate(data, actor, quality) && canStart(order, quality, factory.id) } onSave={save} onClose={() => setView('')} />;
  if (view === 'shipping') return <Shipping order={order} onSave={save} onClose={() => setView('')} />;
  if (view === 'choosePrint') return <form className="cx-panel" onSubmit={(event) => { event.preventDefault(); setView('print'); }}><h2>选择打印工厂单</h2><Field label="打印工厂单"><select required value={printFactoryId} onChange={(event) => setPrintFactoryId(event.target.value)}><option value="">请选择工厂单</option>{order.factoryOrders.map((row) => <option key={row.id} value={row.id}>{row.name}</option>)}</select></Field><div className="cx-actions"><Action>预览生产通知单</Action><button type="button" onClick={() => setView('')}>返回订单</button></div></form>;
  if (view === 'print') return <PrintOrder order={order} factory={order.factoryOrders.find((row) => row.id === printFactoryId)} onPrint={() => log('打印生产通知单', order.id)} onClose={() => setView('')} />;
  if (view === 'share') {
    const link = location.origin + location.pathname + '#share/' + order.shareId;
    return <section className="cx-panel cx-share-panel"><div className="cx-form-heading"><span>客户协作</span><h2>客户查询链接</h2><p>分享单张订单的公开进度，客户无需登录</p></div><QRCodeSVG value={link} size={160} /><p><input readOnly value={link} aria-label="客户查询链接" /></p><div className="cx-actions"><a href={link} target="_blank" rel="noreferrer">预览客户页</a><button onClick={() => setView('')}>返回订单</button></div></section>;
  }
  return <section className="cx-panel cx-order-work">
    <header className="cx-detail-header">
      <div className="cx-detail-title"><button className="cx-quiet" onClick={onBack}>← {mobile ? '返回查单' : '返回列表'}</button><div><div className="cx-detail-title-line"><h2>{order.id}</h2><span className="cx-status" data-status={order.closed ? '已关闭' : order.finished ? '已完成' : order.started ? '进行中' : '未开始'}>{order.closed ? '已关闭' : order.finished ? '已完成' : order.started ? '进行中' : '未开始'}</span></div><p>{order.customer}</p></div></div>
      <div className="cx-actions cx-detail-header-actions">
        {!mobile && onEdit && <button onClick={onEdit}>编辑订单</button>}
      {!mobile && startPermission && !order.started && !order.closed && !last && <Action onClick={() => save({ ...order, started: true }, '开始订单')}>开始订单</Action>}
      {!mobile && startPermission && order.started && !order.closed && !order.finished && !last && <Action onClick={() => save({ ...order, finished: true }, '完成订单')}>完成订单</Action>}
      {!mobile && actor.role === '系统管理员' && !order.closed && !order.finished && <button className="cx-danger" onClick={() => { if (window.confirm('关闭订单后将停止所有节点操作，确认关闭？')) save({ ...order, closed: true }, '关闭订单'); }}>关闭订单</button>}
      {!mobile && canUseOrderMenu && <button onClick={() => { log('生成客户分享链接', order.id); setView('share'); }}>客户分享</button>}
    </div>
    </header>
    <div className="cx-detail-columns">
    <aside className="cx-detail-overview" aria-label="订单信息">
    <div className="cx-detail-summary"><div><span>客户</span><strong>{order.customer}</strong></div><div><span>负责业务员</span><strong>{order.salesperson || '—'}</strong></div><div><span>交货日期</span><strong>{order.deliveryDate}</strong></div><div><span>执行范围</span><strong>{order.factoryOrders.length} 家工厂 · {order.items.length} 条明细</strong></div></div>
    <h3 className="cx-section-heading"><ClipboardCheck size={18} />面料进度</h3>
    <ul className="cx-status-list" aria-label="面料进度">{order.items.map((line, index) => {
      const target = order.factoryOrders.find((row) => row.factoryId === line.factoryId);
      const current = order.flow.find((node) => nodeStatus(order, node, target?.id) !== '已完成');
      return <li key={line.id}><span>明细 {index + 1} · {line.material} · {line.color} · {line.qty} {line.unit}</span>
        <strong>{order.closed ? '已关闭' : current ? current.name + ' · ' + nodeStatus(order, current, target?.id) : order.finished ? '已完成' : '待完成'}</strong></li>;
    })}</ul>
    </aside>
    <div className="cx-detail-execution" aria-label="流程与工厂作业">
    {!mobile && order.flow.some((node) => node.scope === 'order' && node.id !== 'shipping') && <section className="cx-order-process"><h3 className="cx-section-heading"><ClipboardCheck size={18} />整单流程</h3>
    {!mobile && order.flow.filter((node) => node.scope === 'order' && node.id !== 'shipping').map((node) => nodeCard(node, null))}
    </section>}
    <h3 className="cx-section-heading"><Factory size={18} />工厂作业</h3>
    <div className="cx-tabs">{order.factoryOrders.map((row) => <button key={row.id} aria-pressed={row.id === factory?.id} onClick={() => setFactoryId(row.id)}>{row.name}</button>)}</div>
    {factory && <>
      <div className="cx-heading"><h3>{factory.name}</h3>{!mobile && canUseOrderMenu && <button onClick={() => { setPrintFactoryId(''); setView('choosePrint'); }}>生产通知单</button>}</div>
      {order.flow.filter((node) => node.scope === 'factory').map((node) => nodeCard(node, factory.id))}
      <ul className="cx-status-list">{order.items.filter((line) => line.factoryId === factory.factoryId).map((line) => <li key={line.id}>
        <span>{line.material} · {line.color} · {line.qty} {line.unit}</span>
        {quality && canViewQuality && (!mobile || mobileMode === 'quality') && (order.inspections[line.id] || (canOperate(data, actor, quality) && canStart(order, quality, factory.id) && nodeStatus(order, quality, factory.id) !== '已完成')) &&
          <button onClick={() => { setLineId(line.id); setView('inspection'); }}>{order.inspections[line.id] ? '查看质检报告' : '填写质检报告'}</button>}
      </li>)}</ul>
    </>}
    {!mobile && shipping && <article className="cx-node"><div className="cx-node-head"><strong>整单发货</strong><span className="cx-status" data-status={nodeStatus(order, shipping)}>{nodeStatus(order, shipping)}</span></div>
      {order.shipment && nodeStatus(order, shipping) === '已完成' && <p>运单号：{order.shipment.tracking} · {order.shipment.shipDate}</p>}
      {canOperate(data, actor, shipping) && !order.closed && !order.finished && nodeStatus(order, shipping) !== '已完成' && (earlyShipping || canStart(order, shipping, null)) && <Action onClick={() => setView('shipping')}>发货</Action>}
      {canOperate(data, actor, shipping) && nodeStatus(order, shipping) === '已完成' && canReset(order, shipping, null) && <button onClick={() => changeNode(shipping, null, '未开始')}>改回未开始</button>}
    </article>}
    </div></div>
  </section>;
}

export function Orders({ data, actor, save, log, mode, Scanner, initialOrder }) {
  const [selected, setSelected] = useState(initialOrder || '');
  const [editing, setEditing] = useState(false);
  const [query, setQuery] = useState('');
  const [scanning, setScanning] = useState(false);
  const [factoryTarget, setFactoryTarget] = useState('');
  const matches = data.orders.filter((order) => [order.id, order.customer, order.salesperson].some((value) => value?.toLowerCase().includes(query.toLowerCase())));
  const order = data.orders.find((row) => row.id === selected);
  const perms = data.roles.find((role) => role.name === actor.role)?.permissions || [];
  const canEditLimited = perms.includes('all') || perms.includes('editRestricted');
  const restricted = order && (order.flow.length ? Boolean(order.coreLocked ?? Object.values(order.states).some((row) => row.status !== '未开始')) : order.started)
    && !(order.flow[0]?.id === 'review' && order.states.review?.status === '失败');
  const canCreate = ['系统管理员', '录单员'].includes(actor.role);
  if (editing) return <OrderForm key={selected} order={order} data={data} actor={actor} restricted={restricted || Boolean(order && order.creatorId !== actor.id)} canEditLimited={canEditLimited} onCancel={() => setEditing(false)} onSave={(next) => { save(next, order ? '修改订单' : '创建订单'); setSelected(next.id); setEditing(false); }} />;
  if (order) return <OrderWork key={order.id} order={order} data={data} actor={actor} save={save} log={log} scannedFactory={factoryTarget}
    onEdit={mode === 'orders' && !order.closed && !order.finished && (order.creatorId === actor.id || canEditLimited) ? () => {
      if (restricted && !canEditLimited) return window.alert('当前状态下核心字段已锁定。');
      setEditing(true);
    } : undefined}
    onBack={() => { setSelected(''); setFactoryTarget(''); }} />;
  const stats = [
    ['订单总数', data.orders.length, FileText],
    ['进行中', data.orders.filter((row) => row.started && !row.finished && !row.closed).length, Factory],
    ['未开始', data.orders.filter((row) => !row.started && !row.finished && !row.closed).length, ClipboardCheck],
    ['已完成', data.orders.filter((row) => row.finished).length, PackageCheck],
  ];
  return <div className="cx-list-page"><div className="page-header"><div><h1>{{ orders: '订单管理', progress: '进度登记', quality: '质检管理', shipping: '发货管理' }[mode]}</h1><p>管理订单与工厂协作，跟进生产和交付进度</p></div><div className="page-actions">{mode === 'orders' && canCreate && <Action onClick={() => setEditing(true)}><Plus size={16} />新建订单</Action>}</div></div>
    <div className="stat-grid">{stats.map(([label, value, Icon], index) => <div className="stat-card" key={label}><div><span>{label}</span><strong>{value}</strong></div><i className={'stat-icon stat-' + ['ink', 'amber', 'blue', 'green'][index]}><Icon size={20} /></i></div>)}</div>
    <section className="cx-panel cx-list-panel"><div className="toolbar"><label className="cx-search"><Search size={16} /><input aria-label="查询订单" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="搜索订单号、客户或业务员" /></label><div className="cx-actions">{mode !== 'orders' && <button onClick={() => setScanning(true)}>扫码查单</button>}<span className="record-count">共 {matches.length} 张订单</span></div></div>
    <div className="table-wrap"><table><thead><tr><th>订单号</th><th>客户</th><th>业务员</th><th>交货日期</th><th>工厂单</th><th>状态</th></tr></thead><tbody>
      {matches.map((row) => <tr key={row.id}><td><button className="link-button" onClick={() => setSelected(row.id)}>{row.id}</button></td><td className="cell-primary">{row.customer}</td><td>{row.salesperson || '—'}</td><td>{row.deliveryDate}</td><td>{row.factoryOrders.length} 张</td><td><span className="cx-status" data-status={row.closed ? '已关闭' : row.finished ? '已完成' : row.started ? '进行中' : '未开始'}>{row.closed ? '已关闭' : row.finished ? '已完成' : row.started ? '进行中' : '未开始'}</span></td></tr>)}
    </tbody></table>{!matches.length && <p>未找到订单</p>}</div>
    <Scanner open={scanning} orders={data.orders} onClose={() => setScanning(false)} onFound={(id, factoryId) => { setSelected(id); setFactoryTarget(factoryId || ''); setScanning(false); }} />
  </section></div>;
}

function publicStages(order) {
  const ordinary = order.flow.filter((node) => !['review', 'quality', 'shipping'].includes(node.id));
  const touched = (node) => node.scope === 'factory'
    ? order.factoryOrders.some((factory) => nodeStatus(order, node, factory.id) !== '未开始')
    : nodeStatus(order, node) !== '未开始';
  const production = ordinary.length && ordinary.every((node) => completed(order, node)) ? '已完成'
    : ordinary.some(touched) ? '进行中' : '未开始';
  const quality = order.flow.find((node) => node.id === 'quality');
  const qualityDone = Boolean(quality && order.factoryOrders.length && completed(order, quality) && order.items.length
    && order.items.every((line) => order.inspections[line.id]?.result === '通过'));
  const allEntered = quality && order.factoryOrders.length && order.factoryOrders.every((factory) => nodeStatus(order, quality, factory.id) !== '未开始');
  const shipping = order.flow.find((node) => node.id === 'shipping');
  return {
    qualityDone,
    stages: [
      ['生产', production],
      ['质检', qualityDone ? '已完成' : allEntered ? '进行中' : '未开始'],
      ['发货', shipping ? nodeStatus(order, shipping) : '未开始'],
      ['订单完成', order.finished ? '已完成' : '未开始'],
    ],
  };
}

export function CustomerProgress({ order }) {
  const [reportId, setReportId] = useState('');
  const returnPosition = useRef(0);
  const [expanded, setExpanded] = useState(false);
  const [image, setImage] = useState('');
  const progress = order && publicStages(order);
  const stages = progress?.stages || [];
  const reportLine = progress?.qualityDone && order.items.find((line) => line.id === reportId);
  const report = reportLine && order.inspections[reportLine.id];
  function openReport(line) {
    returnPosition.current = window.scrollY;
    setReportId(line.id);
    window.scrollTo(0, 0);
  }
  function closeReport() {
    setImage('');
    setReportId('');
    requestAnimationFrame(() => {
      window.scrollTo(0, returnPosition.current);
      document.querySelector('[data-report-id="' + reportId + '"]')?.focus({ preventScroll: true });
    });
  }

  const status = order?.closed ? '已关闭' : order?.finished ? '已完成' : order?.started ? '进行中' : '未开始';
  if (reportLine) return <div className="h5-page" lang="zh-CN">
    <header className="h5-header"><div className="h5-brand"><span><FlaskConical size={20} /></span><div><strong>创新精细化工</strong><small>质检报告</small></div></div></header>
    <main className="h5-main h5-report-detail"><button className="h5-report-back" onClick={closeReport}>← 返回订单</button>
      <section className="h5-section"><h2>{reportLine.material}</h2><p className="h5-report-color">{reportLine.color}</p><p className="h5-report-order">{order.id}</p>
        <h3>报告说明</h3><p className="h5-report-note">{report.note || '—'}</p><h3>报告图片</h3>
        {!report.images?.length ? <p>—</p> : <div className="cx-photos">{report.images.map((src, index) => <button key={index} aria-label={'放大报告图片 ' + (index + 1)} onClick={() => setImage(src)}><img src={src} alt={'报告图片 ' + (index + 1)} /></button>)}</div>}
      </section>
      {image && <div className="cx-overlay" role="dialog" aria-label="质检图片预览"><button onClick={() => setImage('')}>关闭预览</button><img src={image} alt="质检报告大图" /></div>}
    </main><footer className="h5-footer"><ShieldCheck size={14} />数据由广东创新精细化工提供</footer>
  </div>;
  return <div className="h5-page" lang="zh-CN">
    <header className="h5-header"><div className="h5-brand"><span><FlaskConical size={20} /></span><div><strong>创新精细化工</strong><small>订单进度查询</small></div></div></header>
    {!order ? <main className="h5-main"><h2>未找到订单</h2><p>请联系业务员确认分享链接。</p></main> : <main className="h5-main">
      <section className="h5-order-card"><div className="h5-status"><span>订单状态</span><span className={'status status-' + (order.closed ? 'danger' : order.finished ? 'success' : 'warning')}>{status}</span></div><h1>{order.id}</h1>
        {order.closed && <p className="h5-closed-notice" role="status">订单已关闭，流程不再推进</p>}
        <div className="h5-material-summary" aria-label="本单面料"><div className="h5-material-summary-title"><strong>本单面料</strong><span>共 {order.items.length} 条明细</span></div>
          <ul id="customer-materials">{(expanded ? order.items : order.items.slice(0, 2)).map((line) => <li key={line.id}><div><strong>{line.material}</strong><span>{line.color}</span></div><b>{Number(line.qty).toLocaleString('zh-CN', { maximumFractionDigits: 3 })} {line.unit}</b></li>)}</ul>
          {order.items.length > 2 && <button aria-expanded={expanded} aria-controls="customer-materials" onClick={() => setExpanded(!expanded)}>{expanded ? '收起明细' : '展开全部明细'}<ChevronDown size={16} className={expanded ? 'rotated' : ''} /></button>}
        </div>
      </section>
      <section className="h5-section"><h2>订单进度</h2><div className="h5-timeline">{stages.map(([name, value]) => <div className={'h5-step ' + (value === '已完成' ? 'done' : value === '进行中' ? 'active' : 'pending')} key={name}><div className="h5-step-rail"><span>{value === '已完成' ? <Check size={14} /> : <Clock3 size={14} />}</span>{name !== '订单完成' && <i />}</div><div><header><strong>{name}</strong><span>{value}</span></header></div></div>)}</div></section>
      <section className="h5-section h5-reports"><h2>质检报告</h2>{!progress.qualityDone ? <div className="report-empty"><strong>{order.closed ? '订单已关闭，暂无可查看的质检报告' : '暂无可查看的质检报告'}</strong>{!order.closed && <p>质检完成且所有面料通过后，报告将在这里展示。</p>}</div> : <ul className="h5-report-list">{order.items.map((line) => <li key={line.id}><div><strong>{line.material}</strong><span>{line.color}</span></div><button data-report-id={line.id} onClick={() => openReport(line)}>查看报告</button></li>)}</ul>}</section>

    </main>}
    <footer className="h5-footer"><ShieldCheck size={14} />数据由广东创新精细化工提供</footer>
  </div>;
}

export function MiniProgram({ data, save, log, Scanner, bind, unbind }) {
  const [bound, setBound] = useState(() => localStorage.getItem('cx-mini-bound') || '');
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState('');
  const [scanning, setScanning] = useState(false);
  const [factoryId, setFactoryId] = useState('');
  const [profile, setProfile] = useState(false);
  const [mobileMode, setMobileMode] = useState('');
  const actor = data.employees.find((employee) => employee.id === bound && employee.status === '在职' && employee.bound);
  const order = data.orders.find((row) => row.id === selected);
  const permissions = data.roles.find((role) => role.name === actor?.role)?.permissions || [];
  const modes = [['progress', '进度登记'], ['quality', '质检管理']].filter(([key]) => permissions.includes('all') || permissions.includes(key));
  const activeMode = modes.some(([key]) => key === mobileMode) ? mobileMode : modes[0]?.[0];
  useEffect(() => {
    if (bound && !actor) {
      localStorage.removeItem('cx-mini-bound');
      setBound('');
    }
  }, [bound, actor]);
  function find(id, target) {
    const hit = data.orders.find((row) => row.id.toLowerCase() === id.trim().toLowerCase());
    if (!hit) return setError('未找到该订单，请检查单号。');
    setError('');
    setSelected(hit.id);
    setFactoryId(target || '');
    setScanning(false);
  }
  return <main className="cx-mobile"><header className="cx-heading"><strong>生产协同 · 小程序演示</strong><a href={location.pathname}>PC 端</a></header>
    {!actor ? <form className="cx-panel" onSubmit={(event) => {
      event.preventDefault();
      const values = Object.fromEntries(new FormData(event.currentTarget));
      const employee = data.employees.find((row) => row.code === values.account.trim() && row.status === '在职');
      if (!employee || values.password !== employee.password || employee.bound) {
        log('小程序绑定失败', values.account, '失败');
        return setError(employee?.bound ? '账号已绑定，请先在 PC 解除绑定。' : '账号或密码错误，或账号已停用。');
      }
      bind(employee.id);
      localStorage.setItem('cx-mini-bound', employee.id);
      setBound(employee.id);
      setError('');
    }}><h1>登录并绑定</h1><p>演示账号 E027 或 E035，初始密码 demo1234</p><Field label="员工账号"><input name="account" required /></Field><Field label="密码"><input name="password" type="password" required /></Field>{error && <p role="alert">{error}</p>}<Action>登录并绑定</Action></form>
    : <><nav className="cx-tabs">{modes.map(([key, label]) => <button key={key} aria-pressed={!profile && activeMode === key} onClick={() => { setMobileMode(key); setProfile(false); }}>{label}</button>)}<button aria-pressed={profile} onClick={() => setProfile(true)}>我的</button></nav>
      {profile ? <section className="cx-panel"><h2>{actor.name}</h2><p>{actor.code} · {actor.role}</p><button onClick={() => { unbind(actor.id); setSelected(''); setProfile(false); }}>解除绑定</button></section>
      : !activeMode ? <p>当前账号未开通小程序作业菜单。</p>
      : order ? <OrderWork key={order.id + activeMode} order={order} data={data} actor={actor} mobile mobileMode={activeMode} save={(next, event) => save(next, event, actor)} log={log} scannedFactory={factoryId} onBack={() => setSelected('')} />
      : <form className="cx-panel" onSubmit={(event) => { event.preventDefault(); find(query); }}><h1>查找订单</h1><Field label="订单号"><input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={data.orders[0]?.id} /></Field>
        {error && <p role="alert">{error}</p>}<div className="cx-actions"><Action>查询</Action><button type="button" onClick={() => setScanning(true)}>扫码查单</button>{data.orders[0] && <button type="button" onClick={() => setQuery(data.orders[0].id)}>填入示例单号</button>}</div></form>}
    </>}
    <Scanner open={scanning} orders={data.orders} onClose={() => setScanning(false)} onFound={find} />
  </main>;
}
