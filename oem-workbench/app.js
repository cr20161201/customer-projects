'use strict';

let account = window.workbenchAccount;
const storageSuffix = account ? `:${account.id}` : '';
const STORAGE_KEY = 'aopin-order-workbench-v2' + storageSuffix;
const STYLE_NUMBER_KEY = 'aopin-style-numbers-v1' + storageSuffix;
const styleNumberDate = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai', year: 'numeric', month: '2-digit', day: '2-digit'
});
const quoteMoney = new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const quotePriceInput = new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2, useGrouping: false });
const quotationCategories = ['面料', '辅料', '工艺'];
const fixedQuotationCategories = ['工价', '管理费'];
const initialStaffByRole = {
  老板: ['林总'],
  老板娘: ['妮妮'],
  主管: ['姐姐'],
  理单员: ['陈师傅'],
  设计师: ['小钟'],
  版师: ['林师傅'],
  采购负责人: ['水东', '姐姐'],
  样衣负责人: ['婶婶'],
  仓库收货: ['许师傅'],
  仓库发料: ['肖师傅'],
  质检员: ['罗师傅'],
  财务: ['妮妮'],
  裁床: [],
  外发经办: [],
  生产线: [],
  后整包装: [],
  交付经办: []
};
const staffFunctionGroups = [
  { title: '管理层', positions: ['老板', '老板娘', '主管', '财务'] },
  { title: '产前样组', positions: ['理单员', '设计师', '版师', '样衣负责人'] },
  { title: '大货组', positions: ['采购负责人', '仓库收货', '仓库发料', '裁床', '外发经办', '生产线', '质检员', '后整包装', '交付经办'] }
];
const managementRoles = staffFunctionGroups[0].positions;
const initialQuotationRoles = [...managementRoles, '设计师'];
const staffFunctionNames = {
  理单员: '理单', 设计师: '设计', 版师: '制版', 样衣负责人: '样衣制作',
  采购负责人: '采购', 仓库收货: '收货', 仓库发料: '发料', 裁床: '裁剪',
  外发经办: '外发', 生产线: '生产', 质检员: '质检', 后整包装: '包装', 交付经办: '交付'
};
const staffResponsibilities = {
  老板: '参与打样核价与报价',
  老板娘: '参与报价，核对出货与回款',
  主管: '参与报价，协调打样备料和大货进度',
  财务: '核对采购单、出货、应收与结款',
  理单员: '登记客户报价确认，订辅料，建大货单',
  设计师: '拆解款式图、制作工艺单，跟进客户修改',
  版师: '制版放码，维护纸样和尺寸表',
  样衣负责人: '制作和修改样衣，拍照留档，登记样衣去向',
  采购负责人: '采购面料和里布，确认大货实样色卡',
  仓库收货: '按采购单核对到货，登记实收、缺料与齐套情况',
  仓库发料: '按已放行工单发料，登记领用和去向',
  裁床: '按确认版纸样和尺码配比裁剪，交接裁片',
  外发经办: '交接印花、绣花或缝制外发，跟进回厂检查',
  生产线: '按确认产前样和工单生产，记录进度与异常',
  质检员: '按确认产前样核对尺寸和工艺，登记检验结果',
  后整包装: '按客户要求套袋、装箱并核对件数',
  交付经办: '登记出货和签收，跟进客户抽检结果'
};
const attributedOrderActions = new Set(['new', 'track-sample', 'record', 'task', 'edit-process', 'edit-quote', 'edit-order', 'repeat', 'toggle-sample-pause', 'bom-item', 'candidate', 'dismiss', 'link-sample-quote', 'upload-sample-files', 'add-bom-item', 'confirm-sample-round', 'convert-sample-round']);
const PHASES = ['报价', '样衣', '大货', '质检', '回款'];
const TASKS = [
  { key: 'quote', label: '客户接受报价', role: '理单员', phase: 0 },
  { key: 'process', label: '工艺单确认', role: '设计师', phase: 1 },
  { key: 'pattern', label: '制版与放码', role: '版师', phase: 1 },
  { key: 'bom', label: '打样 BOM 落定', role: '主管', phase: 1 },
  { key: 'materials', label: '打样面辅料到位', role: '主管', phase: 1 },
  { key: 'development', label: '开发样制作完成', role: '样衣负责人', phase: 1 },
  { key: 'sample', label: '产前样制作完成', role: '样衣负责人', phase: 1 },
  { key: 'internal', label: '公司确认产前样', role: '样衣负责人', phase: 1 },
  { key: 'customer', label: '客户确认产前样', role: '设计师', phase: 1 },
  { key: 'final', label: '最终生产资料归档', role: '设计师', phase: 1 },
  { key: 'bulk', label: '大货面辅料准备', role: '主管', phase: 2 },
  { key: 'outsource', label: '外发交接与完工', role: '主管', phase: 2 },
  { key: 'qcInternal', label: '公司内部质检', role: '质检员', phase: 3 },
  { key: 'qcCustomer', label: '客户质检', role: '质检员', phase: 3 },
  { key: 'payment', label: '客户结款', role: '财务', phase: 4 }
];
const app = document.querySelector('#app');
const modal = document.querySelector('#modal');
const sampleGridOptions = [5, 7, 10];
let sampleGridColumns = 5;
let libraryFilter = 'all';
let assetFilter = '面料';
let quotationDraft;
let selectedPhase = null;
let selectedSampleStep = null;
let draftFiles = [];
let fileLoading = false;
let noticeTimer;
const sampleStepLabels = { quote: '报价', process: '工艺单', pattern: '制版', materials: '配料', development: '开发样', sample: '产前样' };
const samplePreparationSteps = ['process', 'pattern', 'materials'];
const sampleRecordTypes = { quote: '客户沟通', process: '工艺资料', pattern: '版型文件', materials: '面辅料资料', development: '样衣记录', sample: '样衣记录' };
const samplePreparationTasks = ['process', 'pattern', 'bom', 'materials'];
const sampleTaskDependencies = {
  process: ['quote'], pattern: ['quote'], bom: ['quote'], materials: ['bom'],
  development: samplePreparationTasks, sample: ['development'],
  internal: ['sample'], customer: ['sample'], final: ['internal', 'customer']
};
const productionTaskDependencies = {
  bulk: ['final'], outsource: ['bulk'], qcInternal: ['outsource'],
  qcCustomer: ['qcInternal'], payment: ['qcCustomer']
};

const schoolSamples = [
  { id: 'SY-SCHOOL-TROUSERS', name: '校服长裤', previousName: '运动卫衣来样', cover: 'images/school-trousers.png' },
  { id: 'SY-SCHOOL-SHORTS', name: '校服短裤', previousName: '秋季运动校服', cover: 'images/school-shorts.png' },
  { id: 'AP-1123-02', name: '校服长袖上衣', cover: 'images/school-long-sleeve.png' },
  { id: 'SY-SCHOOL-SHORT-SLEEVE', name: '校服短袖上衣', cover: 'images/school-short-sleeve.png' },
  { id: 'AP-1123-01', name: '校服外套', cover: 'images/school-jacket.png' }
];
const extraSchoolSamples = [
  { group: 'red-white', label: '红白撞色', styles: [
    ['trousers', '长裤'], ['shorts', '短裤'], ['long-sleeve', '长袖上衣'],
    ['short-sleeve', '短袖上衣'], ['jacket', '外套']
  ] },
  { group: 'girls', label: '女生款', styles: [
    ['short-sleeve-shirt', '短袖衬衫'], ['long-sleeve-shirt', '长袖衬衫'],
    ['pleated-skirt', '百褶裙'], ['dress', '连衣裙'], ['blazer', '西装外套']
  ] }
].flatMap(({ group, label, styles }) => styles.map(([code, name]) => ({
  id: `SY-SCHOOL-${group.toUpperCase()}-${code.toUpperCase()}`,
  name: `校服${name}（${label}）`,
  cover: `images/school-${group}-${code}.png`
})));
const sampleTrackingStatuses = ['待登记', '待寄样', '待客户确认', '无需客户确认'];
const demoSampleCustomers = ['远岸运动', '明川校服', 'Northfield Uniforms'];
const demoPausedPositions = [3, 7, 10];
const legacyDemoCompletedPositions = [1, 4, 5, 8, 12, 14];
const sampleStatusClasses = { 打样中: 'stage-working', 打样完成: 'stage-made', 搁置: 'stage-paused' };
const recordDrafts = new Map();

function rememberDraft() {
  const input = document.querySelector('#record-text');
  if (!input || !state.orders.some(order => order.id === input.dataset.orderId)) return;
  const type = document.querySelector('#record-type').value;
  if (input.dataset.defaultType === type && !input.value && !draftFiles.length) {
    recordDrafts.delete(input.dataset.orderId);
    return;
  }
  recordDrafts.set(input.dataset.orderId, {
    text: input.value,
    type,
    files: [...draftFiles]
  });
}

const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const e = escapeHTML;
const uid = prefix => `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
const now = () => new Date().toISOString();
const money = value => Number(value || 0).toLocaleString('zh-CN', { maximumFractionDigits: 2 });
const dateLabel = value => value ? String(value).slice(0, 10).replaceAll('-', '.') : '交期待定';
const timeLabel = value => new Date(value).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
const localDate = (offset = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
};

function seed() {
  const order = {
    id: 'AP-1123-01', customer: '远岸运动', name: '秋冬训练外套', quantity: 800,
    due: localDate(12), quote: 168, received: 0, tasks: { quote: true, process: true, pattern: true },
    process: '袖口按客户原样制作。\n里布采用网眼布，胸标位置按确认图执行。\n拉链颜色为深蓝色，制作前核对长度与颜色。',
    pattern: '训练外套_首版.dxf · S–XXL', factory: '',
    checks: ['核对面辅料规格、颜色及货号', '袖口做法与客户原样一致', '里布采用确认的网眼布', '胸标位置与确认图一致', '拉链颜色、长度与工艺单一致', '核对成衣尺寸及外观'],
    records: [
      { id: 'record-demo-1', type: '客户沟通', text: '客户已接受单价 168 元，先安排产前样。样衣收到后按原样核对工艺。', role: '理单员', at: now(), files: [] },
      { id: 'record-demo-2', type: '工艺资料', text: '工艺单 V01 已确认。袖口按原样，里布改网眼布，胸标按客户确认图。', role: '设计师', at: now(), files: [] },
      { id: 'record-demo-3', type: '版型文件', text: '首版与 S–XXL 放码资料已提交，等待面辅料到位后制作产前样。', role: '版师', at: now(), files: [] }
    ],
    bom: [], candidates: [], events: [{ text: '设计师已确认工艺单，版师已提交制版资料', role: '团队', at: now() }], created: now()
  };
  const second = { ...structuredClone(order), id: 'AP-1123-02', customer: 'Northfield Uniforms', name: '春季校服外套', quantity: 1200, due: localDate(20), quote: 0, tasks: {}, process: '', pattern: '', checks: [], records: [], bom: [], events: [{ text: '收到客户来样，等待报价确认', role: '理单员', at: now() }] };
  return { version: 3, orders: [order, second].map(sample => ({ ...sample, kind: 'sample' })), assets: [], role: '理单员' };
}

function migrateSaved(saved) {
  if (saved.version === 3) return saved;
  const samples = saved.orders.filter(order => !order.sourceId);
  const production = saved.orders.filter(order => order.sourceId).map(order => {
    let source = saved.orders.find(item => item.id === order.sourceId);
    const visited = new Set([order.id]);
    while (source?.sourceId && !visited.has(source.id)) {
      visited.add(source.id);
      source = saved.orders.find(item => item.id === source.sourceId);
    }
    return { ...order, kind: 'production', sampleId: source?.id || order.sourceId, sampleVersion: 1 };
  });
  for (const sample of samples) {
    const hasProduction = TASKS.some(task => task.phase >= 2 && sample.tasks[task.key]);
    if (hasProduction) {
      production.push({ ...structuredClone(sample), id: `${sample.id}-P01`, kind: 'production', sampleId: sample.id, sampleVersion: 1 });
    }
    sample.kind = 'sample';
    for (const task of TASKS.filter(task => task.phase >= 2)) delete sample.tasks[task.key];
    if (sample.tasks.final && !sample.snapshot) {
      sample.snapshot = { process: sample.process, processFiles: structuredClone(sample.processFiles || []), pattern: sample.pattern, bom: structuredClone(sample.bom), checks: [...sample.checks], at: sample.created, version: 1 };
    }
    if (sample.snapshot) sample.snapshot.version = sample.snapshot.version || 1;
  }
  return { ...saved, version: 3, orders: [...samples, ...production] };
}

function addWorkbenchExamples() {
  if (state.workbenchExamplesAdded) return;
  const next = structuredClone(state);
  const employee = '测试员工';
  const role = '演示跟单';
  const at = now();
  const customerName = '【测试】青禾学校';
  const materials = [
    { id: 'demo-fabric', category: '面料', name: '【测试】藏青双面布', code: 'TEST-F01', spec: '270 g/m² · 幅宽 155 cm', supplier: '【测试】青禾面料', amount: 0.6, unit: '米' },
    { id: 'demo-trim', category: '辅料', name: '【测试】藏青拉链', code: 'TEST-T01', spec: '5 号 · 55 cm', supplier: '【测试】青禾辅料', amount: 1, unit: '条' }
  ];
  const sampleTasks = Object.fromEntries(TASKS.filter(task => task.phase < 2).map(task => [task.key, true]));
  const cases = [
    { code: '01', style: '秋季运动外套', cover: 'images/school-jacket.png', quantity: 300, stage: 'bulk' },
    { code: '02', style: '红白运动外套', cover: 'images/school-red-white-jacket.png', quantity: 200, stage: 'payment' },
    { code: '03', style: '春季短袖上衣', cover: 'images/school-short-sleeve.png', quantity: 240, stage: 'customer' }
  ];
  for (const { code, style, cover, quantity, stage } of cases) {
    const name = `【测试】${style}`;
    const draft = {
      ...createQuotationDraft(), customer: customerName, style: name,
      colors: [{ name: '红色', sizes: [{ size: 'S', quantity: quantity / 5 }, { size: 'M', quantity: quantity / 4 }] },
        { name: '藏青', sizes: [{ size: 'S', quantity: quantity / 5 }, { size: 'M', quantity: quantity - 2 * (quantity / 5) - quantity / 4 }] }],
      photo: cover, marginFactor: 0.8, fixedCosts: { 工价: 16, 管理费: 5 },
      lines: [
        { id: 'test-cost-fabric', category: '面料', name: '双面布', unitPrice: 28, usage: 0.6 },
        { id: 'test-cost-trim', category: '辅料', name: stage === 'customer' ? '领标' : '拉链', unitPrice: 3, usage: 1 },
        { id: 'test-cost-process', category: '工艺', name: '胸标绣花', unitPrice: 4, usage: 1 }
      ]
    };
    const totals = quotationTotals(draft);
    const sampleId = `TEST-SY-${code}`;
    const bom = structuredClone(materials);
    if (stage === 'customer') {
      Object.assign(bom[1], { id: 'demo-label', name: '【测试】织唛领标', code: 'TEST-T02', spec: '20 × 40 mm', unit: '枚' });
    }
    const sample = {
      id: sampleId, kind: 'sample', customer: customerName, name, cover, quantity,
      quote: totals.unitPrice, received: 0, due: localDate(7), factory: '', created: at, madeAt: at,
      tasks: { ...sampleTasks, customer: stage !== 'customer', final: stage !== 'customer' },
      process: '胸标按确认图定位。左右拼缝对齐，成衣完成后复核尺寸及色差。',
      pattern: '测试纸样 V1 · 130–175',
      checks: ['检查胸标位置与颜色', '复核成衣尺寸'],
      tracking: { status: stage === 'customer' ? '待客户确认' : '待登记', location: `样衣室 A-${code}` },
      bom, candidates: [],
      records: [{ id: `test-record-${code}`, type: '样衣记录', text: stage === 'customer' ? '【测试】样衣已寄出，等待客户确认。' : '【测试】客户已确认样衣，资料归档 V1。', role, employee, at, files: [] }],
      events: [{ text: stage === 'customer' ? '登记寄出样衣，待客户确认' : '确认样衣并归档生产资料 V1', role, employee, at }]
    };
    if (sample.tasks.final) {
      const { process, pattern, checks } = sample;
      sample.snapshot = { process, pattern, checks: [...checks], bom: structuredClone(bom), processFiles: [], at, version: 1 };
    }
    next.orders.push(sample);
    const customer = upsertAsset({ category: '客户', name: customerName, orderId: sample.id, source: '测试报价与打样' }, next.assets);
    customer.quotationHistory ||= [];
    customer.quotationHistory.push({ ...draft, ...totals, id: `TEST-Q-${code}`, role, employee, savedAt: at });
    if (sample.tasks.final) {
      const paid = stage === 'payment';
      const production = {
        ...structuredClone(sample), id: `TEST-SC-${code}`, kind: 'production', sampleId, sampleVersion: 1,
        due: localDate(21), factory: '【测试】青禾成衣厂', received: paid ? totals.grandTotal : 0,
        tasks: { ...sample.tasks, bulk: paid, outsource: paid, qcInternal: paid, qcCustomer: paid, payment: paid },
        materialReceipts: Object.fromEntries(bom.map(item => {
          const required = Number((item.amount * quantity).toFixed(2));
          return [item.id, { required, arrived: paid ? required : Math.floor(required * 0.75), expected: localDate(5), owner: employee, role, employee, at }];
        })),
        records: [{ id: `test-production-${code}`, type: '生产资料', text: `【测试】引用 ${sampleId} 的产前样最终确认版 V1。`, role, employee, at, files: [] }],
        events: [{ text: paid ? '确认出货并结款' : '登记面辅料部分到货，待齐套', role, employee, at }]
      };
      next.orders.push(production);
      upsertAsset({ category: '客户', name: customerName, orderId: production.id, source: '测试大货订单' }, next.assets);
      for (const item of bom) {
        upsertAsset({ ...item, orderId: production.id, source: '测试采购到料' }, next.assets);
        upsertAsset({ category: '供应商', name: item.supplier, orderId: production.id, source: '测试采购到料' }, next.assets);
      }
      upsertAsset({ category: '款式', name, code: sampleId, spec: '测试产前样 · 确认版 V1', orderId: sampleId, source: '测试样衣归档' }, next.assets);
    }
  }
  next.staffFunctions = { ...staffFunctions, [role]: { group: '产前样组', title: role, duty: '【测试】登记报价、样衣和采购到料记录' } };
  next.staffByRole = { ...staffByRole, [role]: [employee] };
  next.workbenchExamplesAdded = true;
  if (!save(next)) return;
  state = next;
  staffFunctions = state.staffFunctions;
  staffByRole = state.staffByRole;
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if ([2, 3].includes(saved?.version) && Array.isArray(saved.orders) && Array.isArray(saved.assets)) return migrateSaved(saved);
  } catch (_) { /* Start with the demo if local storage is unavailable or invalid. */ }
  return seed();
}
let state = load();
applySchoolPhotos();
applySampleDemoGroups();
repairLegacyDemoStages();
quotationDraft = state.quotationDraft ? migrateQuotationDraft(state.quotationDraft) : createQuotationDraft();
let staffFunctions = state.staffFunctions ?? Object.fromEntries(staffFunctionGroups.flatMap(({ title, positions }) =>
  positions.map(position => [position, { group: title, title: staffFunctionNames[position] || position, duty: staffResponsibilities[position] }])));
let staffByRole = Object.fromEntries(Object.keys(staffFunctions).map(position => {
  const savedNames = state.staffByRole?.[position];
  const migrateSupervisor = position === '主管' && !state.staffFunctions && !state.quotationRoles && !savedNames?.length;
  const names = migrateSupervisor ? initialStaffByRole[position] : savedNames ?? initialStaffByRole[position] ?? [];
  return [position, [...new Set(names.map(staffDisplayName))]];
}));
state.employee = account?.name ?? staffDisplayName(state.employee);
removeUnassignedStaffFunctions();
const staffPicker = document.querySelector('#role');

function removeUnassignedStaffFunctions() {
  if (state.staffUnassignedCleanupApplied) return;
  const assigned = Object.keys(staffFunctions).filter(position => staffByRole[position].some(Boolean));
  staffFunctions = Object.fromEntries(assigned.map(position => [position, staffFunctions[position]]));
  staffByRole = Object.fromEntries(assigned.map(position => [position, staffByRole[position]]));
  state = { ...state, staffFunctions, staffByRole, staffUnassignedCleanupApplied: true };
  save();
}

function staffFunctionName(position) {
  return staffFunctions[position]?.title || staffFunctionNames[position] || position;
}

function staffDisplayName(name) {
  if (name === '爱华姐') return '姐姐';
  if (name === '老板娘') return '妮妮';
  return name || '';
}

function renderStaffPicker() {
  if (account) {
    staffPicker.closest('.role-label').hidden = true;
    const accountLabel = document.querySelector('#staff-account');
    accountLabel.hidden = false;
    accountLabel.innerHTML = `<strong>${e(account.name)}</strong><span>${account.administrator ? '管理员' : '员工'}</span><button type="button" class="small link">退出</button>`;
    accountLabel.querySelector('button').onclick = async () => {
      try {
        const response = await fetch('/api/auth/sign-out', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' });
        if (!response.ok) throw new Error();
        location.replace('/signin.html');
      } catch { showAlert('退出失败，请重试。', 'error'); }
    };
    document.querySelector('.demo-label').textContent = '账号登录 · 业务数据本机保存';
    return;
  }
  const names = [...new Set(Object.values(staffByRole).flat())];
  staffPicker.innerHTML = `<option value="">选择员工</option>${names.map(name => `<option value="${e(name)}">${e(name)}</option>`).join('')}`;
  staffPicker.value = names.includes(state.employee) ? state.employee : '';
  workbenchComboboxes.get(staffPicker)?.sync();
}

function employeeRoles(employee = state.employee) {
  if (account && employee === account.name) return account.businessRoles;
  return Object.keys(staffByRole).filter(position => staffByRole[position].includes(employee));
}

function recordActor(preferredRoles = []) {
  const roles = employeeRoles();
  return { role: roles.find(position => preferredRoles.includes(position)) || roles[0] || '', employee: account?.name || (roles.length ? state.employee : '') };
}

function actorLabel(record) {
  return staffDisplayName(record.employee) || '填写人未记录';
}

function requireEmployee() {
  if (recordActor().employee) return true;
  showAlert('请先在左下角设置中选择当前员工。');
  setSidebarOpen(true);
  (workbenchComboboxes.get(staffPicker)?.input || staffPicker).focus();
  return false;
}

function quotationRoles() {
  return account?.quoteRoles ?? state.quotationRoles ?? initialQuotationRoles;
}

function canUseQuotationCalculator() {
  return employeeRoles().some(position => quotationRoles().includes(position));
}

function requireQuotationPermission() {
  if (!requireEmployee()) return false;
  if (canUseQuotationCalculator()) return true;
  showAlert('当前员工没有报价权限。');
  return false;
}

function canManageStaff() {
  return account ? account.administrator : staffAdministrators().includes(state.employee);
}

function staffAdministrators() {
  return state.staffAdministrators ?? staffByRole.老板 ?? initialStaffByRole.老板;
}

function renderQuotationAccess(title) {
  workspaceActions.replaceChildren();
  app.innerHTML = `<section class="panel" aria-labelledby="quote-access-title">
    <h1 id="quote-access-title" class="sr-only">${e(title)}</h1>
    <div class="panel-body">${alertMarkup(state.employee ? '当前员工没有报价权限' : '请先选择当前员工', {
      description: state.employee ? '请联系管理员在员工角色中开通权限。' : '在左侧设置中选择当前员工后继续。'
    })}</div>
  </section>`;
}

function applySchoolPhotos() {
  const photoSet = state.schoolPhotoSet || 0;
  if (photoSet >= 2) return;
  const definitions = [...schoolSamples, ...extraSchoolSamples];
  for (const [position, definition] of definitions.entries()) {
    if (photoSet === 1 && position < schoolSamples.length) continue;
    let sample = state.orders.find(item => item.kind === 'sample' && (item.id === definition.id || (definition.previousName && item.name === definition.previousName)));
    if (!sample) {
      sample = {
        id: definition.id, kind: 'sample', customer: position < schoolSamples.length ? 'Northfield Uniforms' : '', quantity: 0,
        due: '', quote: 0, received: 0, tasks: {}, process: '', pattern: '', factory: '',
        checks: [], records: [], bom: [], candidates: [], events: [], created: now()
      };
      state.orders.push(sample);
    }
    sample.name = definition.name;
    sample.cover = definition.cover;
    sample.galleryPosition = position;
  }
  state.schoolPhotoSet = 2;
  save();
}

function applySampleDemoGroups() {
  if (state.sampleDemoGrouped) return;
  const changedCustomers = new Set();
  for (const sample of state.orders) {
    if (sample.kind !== 'sample' || !Number.isInteger(sample.galleryPosition)) continue;
    const customer = demoSampleCustomers[Math.floor(sample.galleryPosition / 5)];
    if (!customer) continue;
    if (sample.customer !== customer) changedCustomers.add(sample.id);
    sample.customer = customer;
    if (!isMadeSample(sample) && demoPausedPositions.includes(sample.galleryPosition)) sample.paused = true;
  }
  state.assets = state.assets.map(asset => asset.category === '客户' ? {
    ...asset,
    orderIds: asset.orderIds.filter(id => !changedCustomers.has(id)),
    sources: asset.sources.filter(source => !changedCustomers.has(source.orderId))
  } : asset).filter(asset => asset.orderIds.length);
  state.sampleDemoGrouped = true;
  save();
}

function legacyDemoCompletionOnly(sample) {
  return sample.kind === 'sample' && sample.tasks.sample === true && Boolean(sample.madeAt)
    && legacyDemoCompletedPositions.includes(sample.galleryPosition)
    && [...schoolSamples, ...extraSchoolSamples][sample.galleryPosition]?.cover === sample.cover
    && !sample.snapshot && !sample.tracking
    && !['development', 'internal', 'customer', 'final'].some(key => sample.tasks[key])
    && !sample.records.some(record => record.type === '产前样制作完成')
    && !sample.events.some(event => event.text.startsWith('确认「产前样制作完成」'));
}

function isLegacyCompletedExample(sample) {
  const code = /^TEST-SY-(0[123])$/.exec(sample.id)?.[1];
  return sample.kind === 'sample' && code && sample.tasks.development === undefined
    && sample.records.length === 1 && sample.records[0].id === `test-record-${code}`
    && sample.records[0].employee === '测试员工'
    && sample.tasks.quote && sample.tasks.sample && sample.tasks.internal
    && samplePreparationTasks.every(key => taskCompleted(sample, key))
    && !sample.snapshotNeedsReview;
}

function repairLegacyDemoStages() {
  const orders = state.orders.map(sample => {
    if (isLegacyCompletedExample(sample)) return { ...sample, tasks: { ...sample.tasks, development: true } };
    if (!legacyDemoCompletionOnly(sample)
      || state.orders.some(order => order.kind === 'production' && order.sampleId === sample.id)) return sample;
    const { madeAt, ...project } = sample;
    const tasks = { ...project.tasks };
    delete tasks.sample;
    return { ...project, tasks };
  });
  const next = { ...state, orders };
  if (orders.some((order, index) => order !== state.orders[index]) && save(next)) state = next;
}

function installSampleScenarios() {
  if (state.sampleScenariosInstalled) return;
  const testCustomer = state.assets.find(asset => asset.category === '客户' && asset.name === '【测试】青禾学校');
  const quote = testCustomer?.quotationHistory?.find(item => item.id === 'TEST-Q-01');
  const scenarioNames = {
    'TEST-SY-01': ['【测试】秋季运动外套', '已归档 · 大货待齐套'],
    'TEST-SY-02': ['【测试】红白运动外套', '已归档 · 大货已结款'],
    'TEST-SY-03': ['【测试】春季短袖上衣', '已寄样 · 待客户确认']
  };
  const protectedIds = new Set([
    ...state.orders.filter(order => order.kind === 'production').map(order => order.sampleId),
    ...(state.purchases || []).map(purchase => purchase.projectId),
    ...state.assets.flatMap(asset => asset.sources.filter(source => source.label !== '客户信息').map(source => source.orderId))
  ]);
  const gallery = [...schoolSamples, ...extraSchoolSamples];
  const removedIds = new Set(state.orders.filter(order => {
    const fixture = gallery[order.galleryPosition];
    return order.kind === 'sample' && fixture?.id === order.id && fixture.name === order.name && fixture.cover === order.cover
      && !protectedIds.has(order.id) && !order.tracking && !order.snapshot && !order.quantity && !order.quote && !order.due
      && !order.process && !order.pattern && !order.processFiles?.length && !order.patternFiles?.length
      && !order.bomFiles?.length && !order.developmentRounds?.length && !order.linkedQuote
      && !Object.values(order.tasks).some(Boolean) && !order.bom.length && !order.checks.length
      && !order.candidates.length && !order.records.length && !order.events.length;
  }).map(order => order.id));
  const orders = state.orders.filter(order => !removedIds.has(order.id)).map(order => {
    const names = Object.hasOwn(scenarioNames, order.id) && scenarioNames[order.id];
    return names && order.name === names[0] ? { ...order, name: `【测试】${names[1]}` } : order;
  });
  const scenarios = [
    ['unquoted', '待报价', {}],
    ['offered', '报价已录入 · 待客户接受', {}, { offered: true }],
    ['quoted', '已报价 · 待准备', { quote: true }],
    ['process', '已填写工艺单', { quote: true, process: true }],
    ['pattern', '已完成制版', { quote: true, pattern: true }],
    ['materials', '已完成配料', { quote: true, bom: true, materials: true }],
    ['process-pattern', '工艺单和制版已完成 · 待配料', { quote: true, process: true, pattern: true }],
    ['process-materials', '工艺单和配料已完成 · 待制版', { quote: true, process: true, bom: true, materials: true }],
    ['pattern-materials', '制版和配料已完成 · 待工艺单', { quote: true, pattern: true, bom: true, materials: true }],
    ['bom', 'BOM 已确认 · 待面辅料到位', { quote: true, process: true, pattern: true, bom: true }],
    ['prepared', '工艺单、制版、配料均完成', { quote: true, process: true, pattern: true, bom: true, materials: true }],
    ['development', '开发样已完成 · 待转为产前样', { development: true }],
    ['made', '产前样已制作 · 待内部检查', { development: true, sample: true }],
    ['internal', '内部已确认 · 待寄样', { development: true, sample: true, internal: true }, { tracking: '待寄样' }],
    ['no-review', '产前样已制作 · 无需客户确认', { development: true, sample: true, internal: true }, { tracking: '无需客户确认' }],
    ['customer', '客户已确认 · 待资料归档', { development: true, sample: true, internal: true, customer: true }],
    ['ready', '已归档 · 待安排生产', { development: true, sample: true, internal: true, customer: true, final: true }],
    ['paused', '已搁置', {}, { paused: true }]
  ];
  const preparation = { quote: true, process: true, pattern: true, bom: true, materials: true };
  for (const [index, [code, title, flags, options = {}]] of scenarios.entries()) {
    const id = `TEST-SY-CASE-${code.toUpperCase()}`;
    if (orders.some(order => order.id === id)) continue;
    const tasks = flags.development ? { ...preparation, ...flags } : flags;
    const cover = gallery[index % gallery.length].cover;
    const name = `【测试】${title}`;
    const created = now();
    const hasQuote = tasks.quote || options.offered;
    const sample = {
      id, kind: 'sample', name, cover, galleryPosition: index - scenarios.length - 1,
      customer: '【测试】青禾学校', quantity: quote?.quantity || 300, due: '', received: 0, factory: '',
      quote: hasQuote ? quote?.unitPrice || 48 : 0,
      ...(hasQuote && quote ? { linkedQuote: { customerId: testCustomer.id, quoteId: quote.id } } : {}),
      tasks, created, ...(tasks.sample ? { madeAt: created } : {}),
      ...(options.paused ? { paused: true } : {}),
      ...(options.tracking ? { tracking: { status: options.tracking } } : {}),
      process: tasks.process ? '袖口按确认样制作，拼缝对齐。' : '',
      pattern: tasks.pattern ? '测试版型 V1 · S–XL' : '',
      bom: tasks.bom ? [{ id: 'demo-fabric', category: '面料', name: '藏青双面布', code: 'TEST-F01', spec: '270 g/m²', supplier: '【测试】青禾面料', amount: 0.6, unit: '米' }] : [],
      checks: [], candidates: [], records: [], events: []
    };
    if (tasks.final) {
      const { process, pattern, bom, checks } = sample;
      sample.snapshot = { process, pattern, bom: structuredClone(bom), checks: [...checks], at: created, version: 1 };
    }
    orders.push(sample);
  }
  const assets = state.assets.map(asset => ({
    ...asset,
    orderIds: asset.orderIds.filter(id => !removedIds.has(id)),
    sources: asset.sources.filter(source => !removedIds.has(source.orderId))
  }));
  const next = { ...state, orders, assets, sampleScenariosInstalled: true };
  if (save(next)) state = next;
}

function tasksFor(order) {
  return TASKS.filter(task => order.kind === 'sample' ? task.phase < 2 : task.phase >= 2);
}
function phasesFor(order) {
  return order.kind === 'sample' ? [0, 1] : [2, 3, 4];
}
function statusOf(order) {
  if (order.kind === 'sample') {
    if (order.paused) return '搁置';
    return taskCompleted(order, 'sample') ? '打样完成' : '打样中';
  }
  if (order.kind === 'production' && order.tasks.payment) return '已结款';
  return PHASES[phaseOf(order)];
}
function subjectOf(order) {
  return order.kind === 'sample' ? '样衣' : '订单';
}

function save(nextState = state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(nextState));
    return true;
  } catch (_) {
    showAlert('浏览器存储空间不足，本次修改仅保留在当前页面。', 'error');
    return false;
  }
}
let processFileDatabase;
const processFileUrls = new Map();
function openProcessFileDatabase() {
  if (!processFileDatabase) processFileDatabase = new Promise((resolve, reject) => {
    const request = indexedDB.open('aopin-workbench-files', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('process-files');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => {
      processFileDatabase = undefined;
      reject(request.error);
    };
  });
  return processFileDatabase;
}
async function storeProcessFiles(entries) {
  if (!entries.length) return;
  const database = await openProcessFileDatabase();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction('process-files', 'readwrite');
    const store = transaction.objectStore('process-files');
    for (const { key, file } of entries) store.put(file, key);
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error || new Error('工艺单保存失败'));
  });
}
async function readProcessFile(key) {
  const database = await openProcessFileDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction('process-files').objectStore('process-files').get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
async function deleteProcessFiles(keys) {
  if (!keys.length) return;
  const database = await openProcessFileDatabase();
  await new Promise((resolve, reject) => {
    const transaction = database.transaction('process-files', 'readwrite');
    keys.forEach(key => transaction.objectStore('process-files').delete(key));
    transaction.oncomplete = resolve;
    transaction.onerror = () => reject(transaction.error);
  });
}
async function hydrateProcessFileLinks(root) {
  for (const link of root.querySelectorAll('[data-process-file-key]')) {
    const key = link.dataset.processFileKey;
    if (processFileUrls.has(key)) {
      link[link.tagName === 'IMG' ? 'src' : 'href'] = processFileUrls.get(key);
      link.removeAttribute('aria-disabled');
      continue;
    }
    try {
      const file = await readProcessFile(key);
      if (!file || !link.isConnected) {
        link.title = '无法读取该文件';
        continue;
      }
      const url = URL.createObjectURL(file);
      processFileUrls.set(key, url);
      link[link.tagName === 'IMG' ? 'src' : 'href'] = url;
      link.removeAttribute('aria-disabled');
    } catch (_) {
      link.title = '无法读取该文件';
    }
  }
}
function revokeProcessFileUrls() {
  processFileUrls.forEach(url => URL.revokeObjectURL(url));
  processFileUrls.clear();
}
function alertMarkup(title, { variant = 'info', description = '', action = '', compact = false } = {}) {
  const icon = { success: 'circle-check', warning: 'circle-alert', error: 'circle-alert', info: 'info' }[variant];
  return `<div class="ui-alert${compact ? ' ui-alert-compact' : ''}" data-variant="${variant}" role="${variant === 'error' || variant === 'warning' ? 'alert' : 'status'}">
    <svg viewBox="0 0 24 24" aria-hidden="true"><use href="icons/sprite.svg#${icon}"/></svg>
    <strong class="ui-alert-title">${e(title)}</strong>
    ${description ? `<p class="ui-alert-description">${e(description)}</p>` : ''}
    ${action}
  </div>`;
}

function showAlert(message, variant = 'warning') {
  const dialogNotice = document.querySelector('dialog[open] .modal-notice');
  const notice = dialogNotice || document.querySelector('#app-notice');
  notice.innerHTML = alertMarkup(message, { variant });
  if (dialogNotice) return;
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => notice.replaceChildren(), variant === 'success' ? 4500 : 6500);
}
function currentOrder() {
  const id = decodeURIComponent(location.hash.slice(1).split('/')[1] || '');
  return state.orders.find(order => order.id === id);
}

function createQuotationDraft() {
  return {
    id: uid('draft'),
    customer: '',
    style: '',
    colors: [newQuoteColor()],
    marginFactor: '',
    includesTax: false,
    includesShipping: false,
    fixedCosts: Object.fromEntries(fixedQuotationCategories.map(category => [category, ''])),
    lines: quotationCategories.map(category => ({ id: uid('cost'), category, name: '', unitPrice: '', usage: '' }))
  };
}

function newQuoteColor(sizes = []) {
  return { name: '', sizes: sizes.map(size => ({ size, quantity: '' })) };
}

function customerInitials(name) {
  const words = name.normalize('NFKD').replace(/\p{M}/gu, '').match(/[a-z0-9]+|\p{Script=Han}/giu) || [];
  const prefix = words.map(word => {
    if (/^[a-z0-9]/i.test(word)) return words.length === 1 ? word : word[0];
    const code = word.codePointAt(0);
    for (const [start, letters] of customerHanInitials) {
      const initial = letters[code - start];
      if (initial && initial !== '-') return initial;
    }
    return '';
  }).join('').toUpperCase();
  return prefix.slice(0, 12) || 'KH';
}

function reserveStyleNumber(draftId, customer, customerKey) {
  const registry = JSON.parse(localStorage.getItem(STYLE_NUMBER_KEY) || 'null') || {
    customers: {}, owners: {}, counters: {}, drafts: {}
  };
  const reservationKey = JSON.stringify([draftId, customerKey]);
  if (Object.hasOwn(registry.drafts, reservationKey)) return registry.drafts[reservationKey];
  let prefix = Object.hasOwn(registry.customers, customerKey) ? registry.customers[customerKey] : '';
  if (!prefix) {
    const base = customerInitials(customer);
    prefix = base;
    for (let suffix = 2; Object.hasOwn(registry.owners, prefix); suffix += 1) prefix = base + suffix;
    Object.defineProperty(registry.customers, customerKey, { value: prefix, enumerable: true });
    registry.owners[prefix] = customerKey;
  }
  const series = 'style:' + prefix;
  const sequence = (registry.counters[series] || 0) + 1;
  const number = '#' + prefix + '-' + String(sequence).padStart(4, '0');
  registry.counters[series] = sequence;
  registry.drafts[reservationKey] = number;
  localStorage.setItem(STYLE_NUMBER_KEY, JSON.stringify(registry));
  return number;
}

function withNumberLock(operation) {
  return navigator.locks ? navigator.locks.request(STYLE_NUMBER_KEY, operation) : operation();
}

function reserveQuotationNumber(type, recordId) {
  const registry = JSON.parse(localStorage.getItem(STYLE_NUMBER_KEY) || 'null') || {
    customers: {}, owners: {}, counters: {}, drafts: {}
  };
  const key = JSON.stringify([type, recordId]);
  if (Object.hasOwn(registry.drafts, key)) return registry.drafts[key];
  const { year, month, day } = Object.fromEntries(
    styleNumberDate.formatToParts(new Date()).map(part => [part.type, part.value])
  );
  const series = type + '-' + year + month + day;
  const sequence = (registry.counters[series] || 0) + 1;
  const number = '#' + series + '-' + String(sequence).padStart(3, '0');
  registry.counters[series] = sequence;
  registry.drafts[key] = number;
  localStorage.setItem(STYLE_NUMBER_KEY, JSON.stringify(registry));
  return number;
}

async function ensureQuoteStyleNumber(draft) {
  const customer = draft.customer.trim();
  const customerKey = assetNameKey(customer);
  if (!customerKey || !draft.style.trim()) return '';
  if (draft.styleNumber && draft.styleNumberCustomer === customerKey) return draft.styleNumber;
  const reserve = () => reserveStyleNumber(draft.styleReservationId || draft.id, customer, customerKey);
  const number = await withNumberLock(reserve);
  if (draft !== quotationDraft || customerKey !== assetNameKey(draft.customer) || !draft.style.trim()) return '';
  draft.styleNumberCustomer = customerKey;
  draft.styleNumber = number;
  return number;
}

async function refreshQuoteStyleNumber() {
  const draft = quotationDraft;
  const input = app.querySelector('#quote-style-number');
  if (draft.archivedCustomerId && !draft.styleNumber) return;
  try {
    const number = await ensureQuoteStyleNumber(draft);
    if (number && draft === quotationDraft && input?.isConnected && number === currentQuoteStyleNumber(draft)) {
      input.value = number;
      state.quotationDraft = draft;
      save();
      refreshClientQuotation(quotationTotals(draft));
    }
  } catch (_) {
    if (input?.isConnected) showAlert('款式编号生成失败，请重试。', 'error');
  }
}

function currentQuoteStyleNumber(draft) {
  return draft.style.trim() && draft.styleNumberCustomer === assetNameKey(draft.customer) ? draft.styleNumber || '' : '';
}

function addExampleQuotationDraft() {
  if (state.exampleQuotationDraftChecked) return;
  const next = { ...state, exampleQuotationDraftChecked: true };
  const { lines, fixedCosts, ...fields } = quotationDraft;
  const hasInput = [
    fields.customer, fields.style, fields.photo, fields.sizeRange,
    fields.quantityPerColor, fields.colorCount, fields.marginFactor, ...Object.values(fixedCosts),
    ...lines.flatMap(line => [line.name, line.unitPrice, line.usage])
  ].some(value => value !== '' && value != null);
  if (!hasInput) {
    const quote = state.assets.flatMap(asset => asset.quotationHistory || []).find(quote => quote.id === 'TEST-Q-01');
    if (quote) {
      const { customer, style, photo, marginFactor, colors, sizeRange, quantityPerColor, colorCount } = quote;
      next.quotationDraft = { ...createQuotationDraft(), customer, style, photo, marginFactor,
        colors: structuredClone(colors), sizeRange, quantityPerColor, colorCount,
        lines: structuredClone(quote.lines), fixedCosts: { ...quote.fixedCosts } };
    }
  }
  if (save(next)) {
    state = next;
    quotationDraft = next.quotationDraft || quotationDraft;
  }
}

function quotationLineAmount(line) {
  const unitPrice = Number(quotePriceInput.format(Number(line.unitPrice) || 0));
  return Number(quotePriceInput.format(unitPrice * (Number(line.usage) || 0)));
}

function validQuoteCost(value) {
  const amount = Number(value ?? 0);
  return Number.isFinite(amount) && amount >= 0;
}

function validQuoteCosts(draft) {
  return fixedQuotationCategories.every(category => validQuoteCost(draft.fixedCosts?.[category]))
    && (draft.lines || []).every(line => validQuoteCost(line.unitPrice) && validQuoteCost(line.usage));
}

function migrateQuotationDraft(draft) {
  delete draft.packaging;
  draft.id ||= uid('draft');
  draft.fixedCosts ||= Object.fromEntries(fixedQuotationCategories.map(category => {
    const amount = draft.lines.filter(line => line.category === category)
      .reduce((sum, line) => sum + quotationLineAmount(line), 0);
    return [category, amount ? quotePriceInput.format(amount) : ''];
  }));
  draft.lines = draft.lines.filter(line => !fixedQuotationCategories.includes(line.category));
  for (const line of draft.lines) {
    if (line.category === '压胶或印花工艺') line.category = '工艺';
  }
  return draft;
}

function quotationTotals(draft) {
  const totals = Object.fromEntries(quotationCategories.map(category => [category, 0]));
  for (const line of draft.lines) {
    totals[line.category] += quotationLineAmount(line);
  }
  for (const category of fixedQuotationCategories) {
    totals[category] = Number(quotePriceInput.format(Number(draft.fixedCosts[category]) || 0));
  }
  const cost = Object.values(totals).reduce((sum, value) => sum + value, 0);
  const factor = Number(draft.marginFactor);
  const unitPrice = factor > 0 && validQuoteCosts(draft) ? Number(quotePriceInput.format(cost / factor)) : null;
  const quantity = draft.quantityMode === 'total' ? validQuoteTotal(draft.totalQuantity) : Array.isArray(draft.colors)
    ? draft.colors.reduce((sum, color) => sum + quoteColorQuantity(color), 0)
    : (Number(draft.quantityPerColor) || 0) * (Number(draft.colorCount) || 0);
  return { totals, cost, factor, unitPrice, quantity, grandTotal: unitPrice === null ? null : unitPrice * quantity };
}

function validQuoteSize(row) {
  const quantity = Number(row.quantity);
  return Boolean(row.size.trim() && Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 100000000);
}

function quoteColorQuantity(color) {
  return color.name.trim() ? color.sizes.reduce((sum, row) => sum + (validQuoteSize(row) ? Number(row.quantity) : 0), 0) : 0;
}

function validQuoteTotal(value) {
  const quantity = Number(value);
  return Number.isSafeInteger(quantity) && quantity > 0 && quantity <= 100000000 ? quantity : 0;
}

function validQuoteQuantities(draft) {
  if (draft.quantityMode === 'total') return validQuoteTotal(draft.totalQuantity) > 0;
  if (!Array.isArray(draft.colors)) {
    return [draft.quantityPerColor, draft.colorCount].every(value => Number.isSafeInteger(Number(value)) && Number(value) > 0);
  }
  return draft.colors.length > 0 && draft.colors.every(color =>
    quoteColorQuantity(color) > 0 && color.sizes.every(row =>
      row.quantity === '' || Number(row.quantity) === 0 || validQuoteSize(row)));
}

const quoteSizeScale = ['XXXS', 'XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', '4XL', '5XL', '6XL'];

function quoteSizeKey(value) {
  return value.normalize('NFKC').trim().toUpperCase()
    .replace(/^([234])XS$/, (_, count) => 'X'.repeat(Number(count)) + 'S')
    .replace(/^([23])XL$/, (_, count) => 'X'.repeat(Number(count)) + 'L')
    .replace(/^XXXXL$/, '4XL');
}

function parseQuoteSizes(value) {
  const text = value.normalize('NFKC').trim();
  if (!text) return [];
  const parts = text.split(/[,、;\s]+/).filter(Boolean);
  const range = text.match(/^([^\s,、;-]+)\s*[-–—~～至]\s*([^\s,、;-]+)$/);
  if (range) {
    const [, startText, endText] = range;
    const start = quoteSizeKey(startText);
    const end = quoteSizeKey(endText);
    const startIndex = quoteSizeScale.indexOf(start);
    const endIndex = quoteSizeScale.indexOf(end);
    if (startIndex >= 0 && endIndex >= startIndex) return quoteSizeScale.slice(startIndex, endIndex + 1);
    if (/^\d{2,3}$/.test(start) && /^\d{2,3}$/.test(end)) {
      const difference = Number(end) - Number(start);
      const step = difference % 10 === 0 ? 10 : 5;
      if (difference >= 0 && difference % step === 0 && difference / step < 30) {
        return Array.from({ length: difference / step + 1 }, (_, index) => String(Number(start) + index * step));
      }
    }
    return null;
  }
  if (parts.length > 30 || parts.some(part => part.length > 24 || /[-–—~～]/.test(part))) return null;
  return [...new Set(parts.map(quoteSizeKey).filter(Boolean))];
}

function existingQuoteSizes(draft) {
  const sizes = new Set((draft.colors || []).flatMap(color => color.sizes
    .map(row => quoteSizeKey(row.size)).filter(Boolean)));
  return [...sizes];
}

function syncQuoteSizeRows(draft, sizes) {
  for (const color of draft.colors || []) {
    const previous = new Map();
    for (const row of color.sizes) {
      const key = quoteSizeKey(row.size);
      if (!previous.has(key) || previous.get(key) === '') previous.set(key, row.quantity);
      else if (validQuoteSize(row)) previous.set(key, Number(previous.get(key)) + Number(row.quantity));
    }
    color.sizes = sizes.map(size => ({ size, quantity: previous.get(size) ?? '' }));
  }
}

function updateQuoteColors(previous, names, sizes) {
  const namedColors = previous.filter(color => color.name.trim());
  const unchanged = new Map(namedColors.map(color => [color.name.trim(), color]));
  const removed = namedColors.filter(color => !names.includes(color.name.trim()));
  const renamed = names.length === namedColors.length ? removed : [];
  return names.map(name => ({ ...(unchanged.get(name) || renamed.shift() || newQuoteColor(sizes)), name }));
}

function renderQuoteQuantities(sizes) {
  const editor = app.querySelector('#quote-quantities');
  const colors = (quotationDraft.colors || []).map((color, index) => ({ ...color, sourceIndex: index })).filter(color => color.name.trim());
  const legacyTotal = Array.isArray(quotationDraft.colors) ? 0 : quotationTotals(quotationDraft).quantity;
  editor.innerHTML = `
    ${legacyTotal ? `<p class="muted">原报价 ${money(legacyTotal)} 件。添加颜色后按表格中的数量计算。</p>` : ''}
    ${sizes.length && colors.length ? `<div class="quote-size-scroll"><table class="readonly-table quote-size-table" style="min-width: max(100%, ${128 + colors.length * 144}px)" aria-label="颜色与尺码数量">
      <thead><tr><th scope="col">尺码</th>${colors.map((color, index) => `<th scope="col">
        <div class="quote-size-column"><span>${e(color.name)}</span>
        <button type="button" class="small quiet" data-remove-color="${color.sourceIndex}" aria-label="删除第 ${index + 1} 个颜色">×</button></div>
      </th>`).join('')}<th class="quote-add-column" scope="col"><button type="button" class="small quiet" data-add-color aria-label="添加颜色" title="添加颜色">＋</button></th></tr></thead>
      <tbody>${sizes.map((size, rowIndex) => `<tr><th scope="row">${e(size)}</th>${colors.map((color, column) =>
        `<td><input data-size-quantity="${rowIndex}" data-color-column="${color.sourceIndex}" aria-label="第 ${column + 1} 列 ${e(size)} 数量（件）"
          type="number" min="0" max="100000000" step="1" value="${e(color.sizes[rowIndex].quantity)}" placeholder="0"></td>`).join('')}<td></td></tr>`).join('')}</tbody>
      <tfoot><tr><th scope="row">小计（件）</th>${colors.map(color => `<td data-color-subtotal="${color.sourceIndex}"></td>`).join('')}<td></td></tr></tfoot>
    </table></div>` : '<p class="quote-matrix-empty">填写尺码范围和颜色后，自动生成数量表格</p>'}`;
}

function bindQuoteQuantities() {
  const editor = app.querySelector('#quote-quantities');
  const range = app.querySelector('#quote-size-range');
  const notice = app.querySelector('#quote-size-range-notice');
  const colorField = app.querySelector('#quote-color-names');
  colorField.value = (quotationDraft.colors || []).map(color => color.name).filter(Boolean).join('、');
  let sizes = parseQuoteSizes(quotationDraft.quoteSizeRange || '') || [];
  if (!sizes.length) sizes = existingQuoteSizes(quotationDraft);
  range.value = quotationDraft.quoteSizeRange ?? sizes.join('、');
  syncQuoteSizeRows(quotationDraft, sizes);
  renderQuoteQuantities(sizes);
  const commit = () => {
    saveQuotationDraft();
    refreshQuotationResults();
  };
  function applyRange() {
    const parsed = parseQuoteSizes(range.value);
    if (!parsed || (!parsed.length && sizes.length)) {
      range.setAttribute('aria-invalid', 'true');
      notice.textContent = '请输入尺码范围（如 XS–XXL）或用逗号分隔的尺码。';
      refreshClientQuotation(quotationTotals(quotationDraft));
      return;
    }
    range.removeAttribute('aria-invalid');
    notice.textContent = '';
    quotationDraft.quoteSizeRange = range.value;
    sizes = parsed;
    syncQuoteSizeRows(quotationDraft, sizes);
    renderQuoteQuantities(sizes);
    commit();
  }
  range.addEventListener('change', applyRange);
  range.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) applyRange();
  });
  function applyColors() {
    const names = [...new Set(colorField.value.split(/[,，、;；\n]+/).map(name => name.trim()).filter(Boolean))];
    const previous = quotationDraft.colors || [];
    quotationDraft.colors = updateQuoteColors(previous, names, sizes);
    colorField.value = names.join('、');
    renderQuoteQuantities(sizes);
    commit();
  }
  colorField.addEventListener('change', applyColors);
  colorField.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) {
      event.preventDefault();
      applyColors();
      editor.querySelector('[data-size-quantity]')?.focus();
    }
  });
  editor.oninput = ({ target }) => {
    const { colorName, sizeQuantity, colorColumn } = target.dataset;
    if (colorName !== undefined) {
      quotationDraft.colors[Number(colorName)].name = target.value;
      colorField.value = quotationDraft.colors.map(color => color.name).filter(Boolean).join('、');
    }
    else if (sizeQuantity !== undefined) quotationDraft.colors[Number(colorColumn)].sizes[Number(sizeQuantity)].quantity = target.value;
    else return;
    commit();
  };
  editor.onclick = ({ target }) => {
    const button = target.closest('button');
    if (!button) return;
    if (!button.hasAttribute('data-add-color') && !button.hasAttribute('data-remove-color')) return;
    const colors = quotationDraft.colors ||= [];
    const add = button.hasAttribute('data-add-color');
    if (add) {
      colorField.focus();
      if (colorField.value && !/[、，,]$/.test(colorField.value)) colorField.value += '、';
      return;
    }
    colors.splice(Number(button.dataset.removeColor), 1);
    colorField.value = colors.map(color => color.name).filter(Boolean).join('、');
    renderQuoteQuantities(sizes);
    commit();
    editor.querySelector(add ? `[data-color-name="${colors.length - 1}"]` : '[data-add-color]')?.focus();
  };
}

function quoteOwner() {
  return quotationDraft.quoteOwner || (quotationDraft.archivedCustomerId ? quotationDraft.employee : state.employee);
}

function renderQuotationCalculator() {
  if (!canUseQuotationCalculator()) {
    renderQuotationAccess('报价计算器');
    return;
  }
  const entryScroll = app.querySelector('.quote-entry')?.scrollTop ?? 0;
  const previewScroll = app.querySelector('.quote-client-panel > .panel-body')?.scrollTop ?? 0;
  const totals = quotationTotals(quotationDraft);
  const customers = [...new Set([
    ...state.assets.filter(asset => asset.category === '客户').map(asset => asset.name),
    ...state.orders.map(order => order.customer).filter(Boolean)
  ])].sort((a, b) => a.localeCompare(b, 'zh-CN'));
  workspaceActions.innerHTML = `<div class="quote-actions" role="group" aria-label="报价操作">
      ${quotationDraft.archivedCustomerId ? `<div class="quote-save-status">${alertMarkup('已保存', {
        variant: 'success', compact: true, action: '<a class="ui-alert-action" href="#quotation-management/singles">去查看</a>'
      })}</div>` : ''}
      <button type="button" class="small" data-action="save-quote-draft">保存草稿</button>
      <button type="button" class="small" data-action="clear-quote">清空填写</button>
      <button type="button" class="small primary" data-action="save-quote" ${quotationDraft.archivedCustomerId ? 'disabled' : ''}>保存报价</button>
    </div>`;
  app.innerHTML = `<section class="quote-page">
    <h1 class="sr-only">报价计算器</h1>
    <div class="quote-entry">
      <section class="panel quote-style-panel">
        <div class="panel-heading quote-style-heading"><h2>客户与款式</h2>
          ${state.savedQuotationDraft ? '<button type="button" class="link small" data-action="restore-quote-draft">恢复草稿</button>' : ''}
        </div>
        <div class="panel-body quote-style-body">
          <div class="quote-photo-panel">
            <label class="quote-photo" for="quote-photo-input">
              ${quotationDraft.photo ? `<img src="${e(quotationDraft.photo)}" alt="款式照片">` : '<span>＋ 上传照片</span>'}
            </label>
            <input class="sr-only" id="quote-photo-input" type="file" accept="image/jpeg,image/png,image/webp" aria-label="${quotationDraft.photo ? '更换款式照片' : '上传款式照片'}">
            ${quotationDraft.photo ? '<button type="button" class="quote-photo-remove" data-action="remove-quote-photo" aria-label="移除照片" title="移除照片"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="icons/sprite.svg#trash"/></svg></button>' : ''}
          </div>
          <div class="quote-meta-grid">
            <label class="field">客户<input data-quote-field="customer" ${quotationDraft.editQuoteId ? '' : 'list="quote-customers"'} autocomplete="off"  maxlength="100" value="${e(quotationDraft.customer)}" placeholder="选择或输入客户名称" ${quotationDraft.editQuoteId ? 'readonly' : ''}></label>
            <datalist id="quote-customers">${customers.map(name => `<option value="${e(name)}"></option>`).join('')}</datalist>
            <label class="field">报价负责人<input id="quote-owner" value="${e(quoteOwner())}" placeholder="请选择当前员工" readonly></label>
            <label class="field">款式名称<input data-quote-field="style" value="${e(quotationDraft.style)}" placeholder="输入款式名称"></label>
            <label class="field">款式编号<input id="quote-style-number" value="${e(currentQuoteStyleNumber(quotationDraft))}" placeholder="自动生成" readonly></label>

          </div>
        </div>
      </section>
      <section class="panel quote-quantity-card" aria-labelledby="quote-quantities-title">
        <div class="panel-heading quote-quantity-heading"><h2 id="quote-quantities-title">颜色与尺码</h2><label class="quote-mode-switch"><input id="quote-total-mode" type="checkbox" role="switch" ${quotationDraft.quantityMode === 'total' ? 'checked' : ''}>总数报价</label></div>
        <div class="panel-body" id="quote-matrix-panel" ${quotationDraft.quantityMode === 'total' ? 'hidden' : ''}>
          <div class="quote-matrix-fields">
            <label class="field quote-size-range">尺码范围<input id="quote-size-range" maxlength="240" placeholder="如 XS–XXL" aria-describedby="quote-size-range-notice"></label>
            <label class="field">颜色<input id="quote-color-names" maxlength="240" placeholder="如 红色、蓝色" aria-describedby="quote-color-help"></label>
          </div>
          <p id="quote-color-help" class="quote-field-help">多个颜色用顿号或逗号分隔，填写后按回车或移开光标</p>
          <p id="quote-size-range-notice" role="alert"></p>
          <div id="quote-quantities"></div>
          <p class="muted" id="quote-color-count"></p>
        </div>
        <div class="panel-body" id="quote-total-panel" ${quotationDraft.quantityMode === 'total' ? '' : 'hidden'}>
          <label class="field quote-total-field">报价总件数<input id="quote-total-quantity" type="number" inputmode="numeric" min="1" max="100000000" step="1" value="${e(quotationDraft.totalQuantity ?? '')}" placeholder="输入总件数"></label>
        </div>
      </section>
      <section class="panel quote-cost-panel">
        <div class="panel-heading"><h2 id="quote-cost-title">单件成本明细</h2></div>
        <div class="quote-table-wrap"><table class="quote-table" aria-labelledby="quote-cost-title">
          <colgroup><col class="quote-category-col"><col><col class="quote-number-col"><col class="quote-number-col"><col class="quote-number-col"><col class="quote-action-col"></colgroup>
          <thead><tr><th scope="col">分类</th><th scope="col">成本项</th><th scope="col">单价</th><th scope="col">用量</th><th scope="col">小计</th><th scope="col"><span class="sr-only">操作</span></th></tr></thead>
          ${quotationCategories.map(category => renderQuotationGroup(category, totals.totals[category])).join('')}
          ${fixedQuotationCategories.map(renderFixedQuotationCost).join('')}
        </table></div>
        <p id="quote-cost-notice" role="alert" hidden></p>
      </section>
      <section class="panel" aria-labelledby="quote-settings-title">
        <div class="panel-heading"><h2 id="quote-settings-title">报价设置</h2></div>
        <div class="panel-body quote-settings-body">
          <div class="quote-factor-panel">
            <label class="quote-factor-field"><span>报价系数</span><input data-quote-field="marginFactor" type="number" inputmode="decimal" min="0.01" max="1" step="0.01" value="${e(quotationDraft.marginFactor)}" placeholder="0.80" aria-describedby="quote-factor-formula"></label>
            <p id="quote-factor-formula" class="formula-note">报价单价 = 单件成本 ÷ 报价系数</p>
          </div>
          <div class="quote-terms" role="group" aria-label="报价包含费用">
            <label><input type="checkbox" data-quote-checkbox="includesTax" ${quotationDraft.includesTax ? 'checked' : ''}>含税</label>
            <label><input type="checkbox" data-quote-checkbox="includesShipping" ${quotationDraft.includesShipping ? 'checked' : ''}>含运</label>
          </div>
        </div>
      </section>
    </div>
    <div class="quote-output">
    <aside class="panel quote-result" aria-labelledby="quote-live-title">
      <div class="panel-heading"><h2 id="quote-live-title">实时报价</h2></div>
      <div class="panel-body quote-result-body">
        <div class="quote-order-total"><span>订单总价</span><strong data-quote-result="grandTotal"></strong></div>
        <dl class="quote-result-grid">
          <div><dt>报价单价</dt><dd data-quote-result="unitPrice"></dd></div>
          <div><dt>报价数量</dt><dd data-quote-result="quantity"></dd></div>
          <div><dt>单件成本</dt><dd data-quote-result="cost"></dd></div>
        </dl>
      </div>
    </aside>
      <section class="panel quote-client-panel" aria-labelledby="quote-client-title">
        <div class="panel-heading"><h2 id="quote-client-title">客户版预览</h2></div>
        <div class="panel-body"><div id="quote-client-preview"></div></div>
        <div class="quote-client-footer">
          <div id="quote-client-status"></div>
          <button type="button" class="small" data-action="download-client-quote">下载单品报价明细 PNG</button>
        </div>
      </section>
    </div>
  </section>`;
  app.querySelector('#quote-photo-input').onchange = async event => {
    const [file] = event.target.files;
    if (!file) return;
    const draft = quotationDraft;
    const imageUrl = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = imageUrl;
      await image.decode();
      if (draft !== quotationDraft || !event.target.isConnected) return;
      const ratio = Math.min(1, 720 / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * ratio));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * ratio));
      const context = canvas.getContext('2d');
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      draft.photo = canvas.toDataURL('image/jpeg', 0.8);
      saveQuotationDraft();
      renderQuotationCalculator();
    } catch (_) {
      event.target.value = '';
      showAlert('无法读取这张照片，请重新选择。', 'error');
    } finally {
      URL.revokeObjectURL(imageUrl);
    }
  };
  app.querySelectorAll('[data-quote-field]').forEach(input => input.addEventListener('input', () => {
    quotationDraft[input.dataset.quoteField] = input.value;
    app.querySelector('#quote-style-number').value = currentQuoteStyleNumber(quotationDraft);
    saveQuotationDraft();
    refreshQuotationResults();
  }));
  app.querySelectorAll('[data-quote-checkbox]').forEach(input => input.addEventListener('change', () => {
    quotationDraft[input.dataset.quoteCheckbox] = input.checked;
    saveQuotationDraft();
    refreshClientQuotation(quotationTotals(quotationDraft));
  }));
  for (const input of app.querySelectorAll('[data-quote-field="customer"], [data-quote-field="style"]')) {
    input.addEventListener('change', refreshQuoteStyleNumber);
    input.addEventListener('blur', () => {
      if (!currentQuoteStyleNumber(quotationDraft) && quotationDraft.customer.trim() && quotationDraft.style.trim()) refreshQuoteStyleNumber();
    });
  }
  if (!currentQuoteStyleNumber(quotationDraft) && quotationDraft.customer.trim() && quotationDraft.style.trim()) refreshQuoteStyleNumber();
  bindQuoteQuantities();
  const totalMode = app.querySelector('#quote-total-mode');
  const totalInput = app.querySelector('#quote-total-quantity');
  totalMode.onchange = () => {
    if (totalMode.checked && quotationDraft.totalQuantity == null) {
      totalInput.value = quotationTotals(quotationDraft).quantity || '';
      quotationDraft.totalQuantity = totalInput.value;
    }
    quotationDraft.quantityMode = totalMode.checked ? 'total' : 'matrix';
    app.querySelector('#quote-matrix-panel').hidden = totalMode.checked;
    app.querySelector('#quote-total-panel').hidden = !totalMode.checked;
    saveQuotationDraft();
    refreshQuotationResults();
  };
  totalInput.oninput = () => {
    quotationDraft.totalQuantity = totalInput.value;
    saveQuotationDraft();
    refreshQuotationResults();
  };
  refreshQuotationResults();
  const entry = app.querySelector('.quote-entry');
  entry.scrollTop = entryScroll;
  let scrollIdleTimer;
  entry.addEventListener('scroll', () => {
    entry.classList.add('is-scrolling');
    clearTimeout(scrollIdleTimer);
    scrollIdleTimer = setTimeout(() => entry.classList.remove('is-scrolling'), 650);
  }, { passive: true });
  app.querySelector('.quote-client-panel > .panel-body').scrollTop = previewScroll;
  app.querySelectorAll('[data-quote-line], [data-quote-fixed-cost]').forEach(input => {
    const fixedCost = input.dataset.quoteFixedCost;
    const entry = fixedCost ? quotationDraft.fixedCosts : quotationDraft.lines.find(item => item.id === input.dataset.quoteLine);
    const field = fixedCost || input.dataset.field;
    const update = () => {
      if (entry[field] === input.value) return;
      entry[field] = input.value;
      saveQuotationDraft();
      refreshQuotationResults();
    };
    input.addEventListener('input', update);
    if (fixedCost || field === 'unitPrice') input.addEventListener('blur', () => {
      if (!input.value || !validQuoteCost(input.value)) return;
      input.value = quotePriceInput.format(Number(input.value));
      update();
    });
  });
}

function renderQuotationGroup(category, total) {
  const lines = quotationDraft.lines.filter(line => line.category === category);
  const heading = `<th scope="rowgroup" rowspan="${Math.max(1, lines.length)}" class="quote-category">
    <div class="quote-category-heading"><span>${category}</span><button type="button" class="quote-add-line" data-action="add-quote-line" data-category="${category}" aria-label="添加${category}成本项" title="添加${category}成本项">＋</button></div>
    ${lines.length > 1 ? `<small>合计 <span data-category-total="${category}">${quoteMoney.format(total)}</span></small>` : ''}
  </th>`;
  return `<tbody data-quote-group="${category}">${lines.length
    ? lines.map((line, index) => renderQuotationLine(line, index === 0 ? heading : '')).join('')
    : `<tr>${heading}<td colspan="3"></td><td class="quote-line-amount">${quoteMoney.format(total)}</td><td></td></tr>`}</tbody>`;
}

function renderFixedQuotationCost(category) {
  const value = quotationDraft.fixedCosts[category];
  return `<tbody data-quote-group="${category}"><tr class="quote-fixed-cost">
    <th scope="row" class="quote-category">${category}</th><td colspan="3"></td>
    <td class="quote-fixed-amount"><input data-quote-fixed-cost="${category}" type="number" min="0" step="0.01" inputmode="decimal" aria-label="${category}金额" value="${value === '' ? '' : quotePriceInput.format(Number(value))}" placeholder="0.00"></td>
    <td></td>
  </tr></tbody>`;
}

function renderQuotationLine(line, heading) {
  return `<tr data-quote-row="${e(line.id)}">${heading}
    <td><input data-quote-line="${e(line.id)}" data-field="name" aria-label="成本项" value="${e(line.name)}" placeholder="输入成本项"></td>
    <td><input data-quote-line="${e(line.id)}" data-field="unitPrice" type="number" min="0" step="0.01" inputmode="decimal" aria-label="单价" value="${line.unitPrice === '' ? '' : quotePriceInput.format(Number(line.unitPrice))}" placeholder="0.00"></td>
    <td><input data-quote-line="${e(line.id)}" data-field="usage" type="number" min="0" step="0.0001" aria-label="用量" value="${e(line.usage)}" placeholder="0"></td>
    <td class="quote-line-amount" data-line-amount="${e(line.id)}">${quoteMoney.format(quotationLineAmount(line))}</td>
    <td><button class="quote-remove-line" data-action="remove-quote-line" data-id="${e(line.id)}" aria-label="删除成本项">×</button></td>
  </tr>`;
}

function saveQuotationDraft() {
  if (quotationDraft.archivedCustomerId) {
    delete quotationDraft.archivedCustomerId;
    workspaceActions.querySelector('.quote-save-status')?.remove();
    workspaceActions.querySelector('[data-action="save-quote"]').disabled = false;
  }
  state.quotationDraft = quotationDraft;
  save();
}

function storeQuotationDraft() {
  if (!requireQuotationPermission()) return;
  const savedQuotationDraft = { ...structuredClone(quotationDraft), ...recordActor(quotationRoles()) };
  if (!save({ ...state, quotationDraft, savedQuotationDraft })) return;
  state.savedQuotationDraft = savedQuotationDraft;
  renderQuotationCalculator();
  workspaceActions.querySelector('[data-action="save-quote-draft"]').focus();
  showAlert('报价草稿已保存', 'success');
}

function replaceQuotationDraft(draft) {
  if (!save({ ...state, quotationDraft: draft })) return;
  state.quotationDraft = draft;
  quotationDraft = draft;
  if (location.hash !== '#quotations') { location.hash = 'quotations'; return; }
  renderQuotationCalculator();
  app.querySelector('[data-quote-field="customer"]').focus();
}

function quotationDisplay({ quantity, unitPrice, grandTotal }) {
  return {
    quantity: quantity > 0 ? money(quantity) + ' 件' : '—',
    unitPrice: unitPrice > 0 && Number.isFinite(unitPrice) ? quoteMoney.format(unitPrice) : '—',
    grandTotal: grandTotal > 0 && Number.isFinite(grandTotal) ? quoteMoney.format(grandTotal) : '—'
  };
}

function quoteTerms({ includesTax, includesShipping }) {
  if (includesTax) return includesShipping ? '含税含运' : '含税，不含运';
  return includesShipping ? '不含税，含运' : '不含税运';
}

function clientQuotation(draft, totals) {
  const customer = draft.customer.trim();
  const style = draft.style.trim();
  const { quantity, unitPrice, grandTotal } = quotationDisplay(totals);
  return {
    ready: Boolean(customer && style && totals.quantity > 0
      && totals.unitPrice > 0 && Number.isFinite(totals.grandTotal)
      && totals.factor <= 1 && validQuoteCosts(draft) && validQuoteQuantities(draft)),
    photo: draft.photo,
    quoteNumber: draft.quoteNumber || '',
    style: style || '款式待填',
    brandLine: customer ? `奥拼服饰 × ${customer}` : '奥拼服饰',
    details: [
      ...((draft === quotationDraft ? currentQuoteStyleNumber(draft) : draft.styleNumber)
        ? [['款式编号', draft.styleNumber]] : []),
      ...(draft.quantityMode !== 'total' && !Array.isArray(draft.colors) && draft.sizeRange
        ? [['尺码', draft.sizeRange]] : [])
    ],
    prices: [['报价数量', quantity], ['报价单价', unitPrice], ['税运说明', quoteTerms(draft)], ['订单总价', grandTotal]]
  };
}

function clientQuoteQuantities(draft) {
  const colors = draft.colors?.filter(color => color.name.trim()) || [];
  const sizes = existingQuoteSizes(draft);
  if (draft.quantityMode === 'total' || !colors.length || !sizes.length) return null;
  const quantities = colors.map(color => new Map(color.sizes.filter(validQuoteSize)
    .map(row => [quoteSizeKey(row.size), Number(row.quantity)])));
  return {
    headers: ['尺码', ...colors.map(color => color.name.trim())],
    rows: sizes.map(size => [size, ...quantities.map(column => column.has(size) ? money(column.get(size)) : '—')])
  };
}

function clientQuoteQuantityTable(draft, quantity) {
  const matrix = clientQuoteQuantities(draft);
  if (!matrix) return readOnlyFields([['报价总件数', quantity]], '报价数量');
  const { headers, rows } = matrix;
  return `<div class="readonly-table-wrap"><table class="readonly-table quote-client-quantities" aria-label="分色尺码数量">
    <thead><tr>${headers.map(label => `<th scope="col">${e(label)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(([size, ...values]) => `<tr><th scope="row">${e(size)}</th>${values.map(value => `<td>${e(value)}</td>`).join('')}</tr>`).join('')}</tbody>
    <tfoot><tr><th scope="row">合计</th><td colspan="${headers.length - 1}">${e(quantity)}</td></tr></tfoot>
  </table></div>`;
}

function clientQuotationSheet(draft, { brandLine, style, details, prices, photo, quoteNumber }) {
  const list = entries => entries.map(([label, value]) => `<div><dt>${e(label)}</dt><dd>${e(value)}</dd></div>`).join('');
  return `<article class="quote-client-sheet">
    <header><span>${e(brandLine)}</span><div class="quote-sheet-title"><h3>单品报价明细</h3>${quoteNumber ? '<small>' + e(quoteNumber) + '</small>' : ''}</div></header>
    <div class="quote-client-product${photo ? ' has-photo' : ''}">
      ${photo ? `<img src="${e(photo)}" alt="款式照片">` : ''}
      <div><h4>${e(style)}</h4><dl class="quote-client-details">${list(details)}</dl></div>
    </div>
    ${clientQuoteQuantityTable(draft, prices[0][1])}
    <dl class="quote-client-prices">${list(prices.slice(1))}</dl>
  </article>`;
}

function readOnlyFields(rows, label, total) {
  const row = ([name, value]) => `<tr><th scope="row">${e(name)}</th><td>${e(value)}</td></tr>`;
  return `<div class="readonly-table-wrap"><table class="readonly-table readonly-fields" aria-label="${e(label)}">
    <thead><tr><th scope="col">项目</th><th scope="col">内容</th></tr></thead>
    <tbody>${rows.map(row).join('')}</tbody>${total ? `<tfoot>${row(total)}</tfoot>` : ''}
  </table></div>`;
}

function savedQuotationMarkup(quote) {
  const { brandLine, style, details, prices, photo, quoteNumber } = clientQuotation(quote, quote);
  const [quantity, unit, terms, total] = prices;
  const currency = ([label, amount]) => [label, amount === '—' ? amount : `¥${amount}`];
  return `<div class="quote-client-product saved-quote-product${photo ? ' has-photo' : ''}">
    ${photo ? `<img src="${e(photo)}" alt="款式照片">` : ''}
    <div><h3>${e(brandLine)}</h3><p>${e(style)}</p></div>
  </div>
  ${clientQuoteQuantityTable(quote, quantity[1])}
  ${readOnlyFields([...(quoteNumber ? [['单品报价明细编号', quoteNumber]] : []), ...details, currency(unit), terms], '单品报价明细', currency(total))}`;
}

function refreshClientQuotation(totals) {
  const clientQuote = clientQuotation(quotationDraft, totals);
  const ready = clientQuote.ready && (quotationDraft.quantityMode === 'total' || !app.querySelector('#quote-size-range[aria-invalid="true"]'));
  document.querySelector('#quote-client-preview').innerHTML = clientQuotationSheet(quotationDraft, clientQuote);
  document.querySelector('[data-action="download-client-quote"]').disabled = !ready;
  const notice = document.querySelector('#quote-client-status');
  if (ready) notice.replaceChildren();
  else if (!notice.hasChildNodes()) notice.innerHTML = alertMarkup('报价信息待补齐', {
    description: '填写客户、款式和数量，并得出有效报价后可下载。'
  });
}

async function downloadClientQuotation(draft = quotationDraft, totals = quotationTotals(draft)) {
  if (draft === quotationDraft) {
    if (quotationDraft.quantityMode !== 'total' && app.querySelector('#quote-size-range[aria-invalid="true"]')) return;
    if (!draft.archivedCustomerId) await refreshQuoteStyleNumber();
  }
  if (!clientQuotation(draft, totals).ready) return;
  const filename = draft.quoteNumber ? `单品报价明细-${draft.quoteNumber}.png` : '单品报价明细.png';
  await saveQuotationImage(drawClientQuotation(draft, totals), filename);
}

async function saveQuotationImage(image, filename) {
  try {
    const canvas = await image;
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('PNG unavailable');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    showAlert('报价单生成失败，请重试。', 'error');
  }
}

function wrapQuotationText(context, value, type, maxWidth) {
  context.font = type;
  const lines = [''];
  for (const character of value) {
    const last = lines.length - 1;
    if (context.measureText(lines[last] + character).width > maxWidth) lines.push(character);
    else lines[last] += character;
  }
  return lines;
}

function layoutQuotationQuantityTables(context, draft, quantity, tableWidth, tableY) {
  const tableFont = '22px "PingFang SC", sans-serif';
  const tableHeading = '600 22px "PingFang SC", sans-serif';
  const matrix = clientQuoteQuantities(draft);
  const tables = [];
  const tableGap = 16;

  const addTable = (rows, columnCount) => {
    const columnWidth = tableWidth / columnCount;
    const table = rows.map(({ values, emphasis, summary }) => {
      const type = emphasis ? tableHeading : tableFont;
      const cells = values.map((value, column) => {
        const width = summary && column === 1 ? tableWidth - columnWidth : columnWidth;
        return { lines: wrapQuotationText(context, value, type, width - 20), width };
      });
      const height = 20 + Math.max(...cells.map(cell => cell.lines.length)) * 28;
      const row = { cells, type, emphasis, y: tableY, height };
      tableY += height;
      return row;
    });
    tables.push(table);
    tableY += tableGap;
  };
  if (matrix) {
    const colorsPerTable = 5;
    for (let start = 1; start < matrix.headers.length; start += colorsPerTable) {
      const end = start + colorsPerTable;
      const takeColumns = row => [row[0], ...row.slice(start, end)];
      const headers = takeColumns(matrix.headers);
      const rows = [{ values: headers, emphasis: true }, ...matrix.rows.map(row => ({ values: takeColumns(row) }))];
      if (end >= matrix.headers.length) rows.push({ values: ['合计', quantity], emphasis: true, summary: true });
      addTable(rows, headers.length);
    }
  } else {
    addTable([{ values: ['项目', '内容'], emphasis: true }, { values: ['报价总件数', quantity] }], 2);
  }
  return { tables, bottom: tableY };
}

function drawQuotationQuantityTables(context, tables, left, tableWidth) {
  const fill = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  const write = (value, x, y, type, color, align) => {
    context.font = type;
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  };
  for (const table of tables) {
    for (const { cells, type, emphasis, y, height } of table) {
      if (emphasis) fill('#f4f6f8', left, y, tableWidth, height);
      fill('#dce2e8', left, y, tableWidth, 1);
      let x = left;
      cells.forEach(({ lines, width }, column) => {
        fill('#dce2e8', x, y, 1, height);
        lines.forEach((line, index) => {
          write(line, column === 0 ? x + 10 : x + width - 10, y + 31 + index * 28, type, '#253140', column === 0 ? 'left' : 'right');
        });
        x += width;
      });
      fill('#dce2e8', left + tableWidth, y, 1, height);
    }
    const lastRow = table.at(-1);
    fill('#dce2e8', left, lastRow.y + lastRow.height, tableWidth + 1, 1);
  }
}

async function drawClientQuotation(draft, totals) {
  const { brandLine, style, details, prices, photo, quoteNumber } = clientQuotation(draft, totals);
  let image;
  if (photo) {
    const candidate = new Image();
    candidate.src = photo;
    await candidate.decode().catch(() => {});
    if (candidate.naturalWidth && candidate.naturalHeight) image = candidate;
  }
  const canvas = document.createElement('canvas');
  canvas.width = 900;
  const context = canvas.getContext('2d');
  const font = '26px "PingFang SC", sans-serif';
  const heading = '600 36px "PingFang SC", sans-serif';
  const productX = image ? 320 : 48;
  const wrap = (value, type, maxWidth = 852 - productX) => wrapQuotationText(context, value, type, maxWidth);
  const brandLines = wrap(brandLine, font, 480);
  const ruleY = Math.max(quoteNumber ? 140 : 108, 108 + (brandLines.length - 1) * 34);
  const productY = ruleY + 48;
  const nameLines = wrap(style, heading);
  const detailLines = details.map(([label, value]) => wrap(`${label}  ${value}`, font));
  const productHeight = Math.max(image ? 304 : 0, nameLines.length * 48 + detailLines.flat().length * 38 + 16);
  const [[, quantity], ...priceRows] = prices;
  const quantities = layoutQuotationQuantityTables(context, draft, quantity, 804, productY + productHeight + 24);
  const pricesY = quantities.bottom + 12;
  canvas.height = pricesY + priceRows.length * 64 + 48;
  const fill = (color, x, y, width, height) => {
    context.fillStyle = color;
    context.fillRect(x, y, width, height);
  };
  const write = (value, x, y, type, color, align = 'left') => {
    context.font = type;
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(value, x, y);
  };
  fill('#fff', 0, 0, canvas.width, canvas.height);
  brandLines.forEach((line, index) => write(line, 48, 84 + index * 34, font, '#596572'));
  write('单品报价明细', 852, 84, heading, '#253140', 'right');
  if (quoteNumber) write(quoteNumber, 852, 120, '20px sans-serif', '#596572', 'right');
  fill('#253140', 48, ruleY, 804, 2);
  if (image) {
    const scale = Math.min(228 / image.naturalWidth, 304 / image.naturalHeight);
    const width = image.naturalWidth * scale;
    const height = image.naturalHeight * scale;
    fill('#f4f6f8', 48, productY, 228, 304);
    context.drawImage(image, 48 + (228 - width) / 2, productY + (304 - height) / 2, width, height);
  }
  nameLines.forEach((line, index) => write(line, productX, productY + 34 + index * 48, heading, '#253140'));
  detailLines.flat().forEach((line, index) => write(line, productX, productY + 34 + nameLines.length * 48 + index * 38, font, '#596572'));
  drawQuotationQuantityTables(context, quantities.tables, 48, 804);
  priceRows.forEach(([label, value], index) => {
    const y = pricesY + index * 64;
    const isTotal = index === priceRows.length - 1;
    if (isTotal) fill('#edf2f7', 48, y, 804, 64);
    else fill('#e1e5e9', 48, y, 804, 1);
    write(label, 68, y + 42, font, '#596572');
    write(value, 832, y + 42, isTotal ? heading : font, isTotal ? '#285386' : '#253140', 'right');
  });
  return canvas;
}

function refreshQuotationResults() {
  const totals = quotationTotals(quotationDraft);
  const costsValid = validQuoteCosts(quotationDraft);
  const costNotice = app.querySelector('#quote-cost-notice');
  costNotice.hidden = costsValid;
  costNotice.textContent = costsValid ? '' : '成本金额、单价和用量须为大于或等于 0 的数字。';
  app.querySelectorAll('[data-quote-fixed-cost], [data-quote-line][type="number"]').forEach(input => {
    if (validQuoteCost(input.value)) input.removeAttribute('aria-invalid');
    else input.setAttribute('aria-invalid', 'true');
  });
  const colors = quotationDraft.colors || [];
  app.querySelectorAll('[data-color-subtotal]').forEach((output, index) => {
    output.textContent = `${money(quoteColorQuantity(colors[Number(output.dataset.colorSubtotal)]))}`;
  });
  const colorCount = Array.isArray(quotationDraft.colors)
    ? colors.filter(color => color.name.trim()).length : Number(quotationDraft.colorCount) || 0;
  app.querySelector('#quote-color-count').textContent = `${money(colorCount)} 色 · 共 ${money(totals.quantity)} 件`;
  for (const line of quotationDraft.lines) {
    const amount = quotationLineAmount(line);
    const cell = document.querySelector(`[data-line-amount="${CSS.escape(line.id)}"]`);
    if (cell) cell.textContent = quoteMoney.format(amount);
  }
  quotationCategories.forEach(category => {
    const element = document.querySelector(`[data-category-total="${CSS.escape(category)}"]`);
    if (element) element.textContent = quoteMoney.format(totals.totals[category]);
  });
  const values = {
    grandTotal: !costsValid ? '待修正成本' : totals.quantity > 0 ? `¥ ${quoteMoney.format(totals.grandTotal)}` : '待填写数量',
    unitPrice: costsValid ? `${quoteMoney.format(totals.unitPrice)} 元/件` : '—',
    quantity: totals.quantity > 0 ? `${money(totals.quantity)} 件` : '待填写数量',
    cost: costsValid ? `${quoteMoney.format(totals.cost)} 元/件` : '—'
  };
  Object.entries(values).forEach(([key, value]) => {
    const element = document.querySelector(`[data-quote-result="${key}"]`);
    if (element) element.textContent = value;
  });
  document.querySelector('[data-quote-result="grandTotal"]')?.toggleAttribute('data-pending', !costsValid || totals.quantity <= 0);
  refreshClientQuotation(totals);
}

async function saveQuotation() {
  if (quotationDraft.archivedCustomerId) return;
  if (quotationDraft.quantityMode !== 'total' && app.querySelector('#quote-size-range[aria-invalid="true"]')) {
    showAlert('请先修正尺码范围。');
    return;
  }
  const draft = quotationDraft;
  if (!draft.customer.trim() || !draft.style.trim()) {
    showAlert('请先填写客户和款式名称。');
    return;
  }
  if (!validQuoteCosts(draft)) {
    showAlert('请修正成本明细中的无效金额、单价或用量。');
    return;
  }
  const totals = quotationTotals(draft);
  if (!clientQuotation(draft, totals).ready) {
    showAlert('请填写有效的报价数量、成本和报价系数。');
    return;
  }
  if (!requireQuotationPermission()) return;
  let styleNumber;
  try {
    styleNumber = await ensureQuoteStyleNumber(draft);
  } catch (_) {
    showAlert('款式编号生成失败，请重试。', 'error');
    return;
  }
  if (!styleNumber || draft !== quotationDraft || draft.archivedCustomerId) return;
  const quoteId = draft.editQuoteId || draft.pendingQuoteId || (draft.pendingQuoteId = uid('quotation'));
  let quoteNumber;
  try {
    quoteNumber = draft.quoteNumber || await withNumberLock(() => reserveQuotationNumber('Q', quoteId));
  } catch (_) {
    showAlert('单品报价明细编号生成失败，请重试。', 'error');
    return;
  }
  if (draft !== quotationDraft || draft.archivedCustomerId || styleNumber !== currentQuoteStyleNumber(draft)) return;
  const currentTotals = quotationTotals(draft);
  if (!clientQuotation(draft, currentTotals).ready) return;
  const customerName = draft.customer.trim();
  const assets = [...state.assets];
  const existingOrder = state.orders.find(order => assetNameKey(order.customer) === assetNameKey(customerName));
  const customer = upsertAsset({ category: '客户', name: existingOrder?.customer || customerName }, assets);
  const previousQuote = (customer.quotationHistory || []).find(entry => entry.id === draft.editQuoteId);
  if (draft.editQuoteId && !previousQuote) { showAlert('找不到待编辑的原报价。'); return; }
  const quote = {
    id: quoteId,
    quoteNumber,
    customer: customer.name,
    style: quotationDraft.style.trim(),
    styleNumber,
    styleReservationId: draft.styleReservationId || draft.id,
    quoteOwner: draft.quoteOwner || previousQuote?.employee || state.employee,
    quantityMode: draft.quantityMode,
    totalQuantity: draft.totalQuantity,
    includesTax: Boolean(draft.includesTax),
    includesShipping: Boolean(draft.includesShipping),
    ...(Array.isArray(quotationDraft.colors)
      ? { colors: structuredClone(quotationDraft.colors), quoteSizeRange: quotationDraft.quoteSizeRange }
      : { sizeRange: quotationDraft.sizeRange, quantityPerColor: quotationDraft.quantityPerColor, colorCount: quotationDraft.colorCount }),
    photo: quotationDraft.photo || '',
    marginFactor: Number(quotationDraft.marginFactor) || null,
    lines: structuredClone(quotationDraft.lines),
    fixedCosts: { ...quotationDraft.fixedCosts },
    ...currentTotals,
    ...recordActor(quotationRoles()),
    savedAt: previousQuote?.savedAt || now(),
    updatedAt: now()
  };
  assets[assets.indexOf(customer)] = {
    ...customer,
    quotationHistory: [...(customer.quotationHistory || []).filter(entry => entry.id !== quoteId), quote]
  };
  const archivedDraft = { ...quotationDraft, quoteOwner: quote.quoteOwner, editQuoteId: quoteId, quoteNumber, archivedCustomerId: customer.id };
  const nextState = { ...state, assets, quotationDraft: archivedDraft };
  if (nextState.savedQuotationDraft?.id === quotationDraft.id) delete nextState.savedQuotationDraft;
  if (!save(nextState)) {
    showAlert('浏览器存储空间不足，报价尚未保存。', 'error');
    return;
  }
  state = nextState;
  quotationDraft = nextState.quotationDraft;
  renderQuotationCalculator();
  workspaceActions.querySelector('.quote-save-status a').focus({ preventScroll: true });
}
function phaseOf(order) {
  const pending = tasksFor(order).find(task => !taskCompleted(order, task.key));
  return pending ? pending.phase : phasesFor(order).at(-1);
}
function log(order, text, actor = recordActor()) {
  order.events.unshift({ text, ...actor, at: now() });
}
function taskCompleted(order, key) {
  return Boolean(order.tasks[key])
    && (order.kind !== 'sample' || prerequisites(order, key).length === 0);
}

function prerequisites(order, key) {
  const dependencies = order.kind === 'sample' ? sampleTaskDependencies : productionTaskDependencies;
  return (dependencies[key] || []).filter(dependency => !taskCompleted(order, dependency));
}

function canArrangeProduction(sample) {
  return sample.kind === 'sample' && !sample.paused && taskCompleted(sample, 'final')
    && Boolean(sample.snapshot) && !sample.snapshotNeedsReview;
}

function missingLabels(order, key) {
  return prerequisites(order, key).map(dependency => TASKS.find(task => task.key === dependency).label).join('、');
}
function openModal(title, body, submitLabel, onSubmit, description = '', footerActions) {
  const headerClose = footerActions
    ? `<button type="button" class="quote-action-icon" data-close aria-label="关闭" title="关闭">${quotationActionIcon('close')}</button>`
    : '<button type="button" data-close aria-label="关闭">×</button>';
  const footer = footerActions
    ? `<div class="quote-footer-tools">${footerActions.tools}</div>
      <div class="quote-footer-tools">
        ${footerActions.download}
        <button type="button" class="quote-action-icon" data-close aria-label="关闭" title="关闭">${quotationActionIcon('close')}</button>
      </div>`
    : `<button type="button" data-close>${submitLabel ? '取消' : '关闭'}</button>
      ${submitLabel ? `<button class="primary" type="submit">${e(submitLabel)}</button>` : ''}`;
  document.querySelector('#modal-content').innerHTML = `<form id="modal-form"${footerActions ? ' class="modal-fixed-actions"' : ''} novalidate>
    <div class="modal-head"><div><h2 id="modal-title">${e(title)}</h2>${description ? `<p id="modal-description">${e(description)}</p>` : ''}</div>${headerClose}</div>
    <div class="modal-body"><div class="modal-notice"></div>${body}</div>
    <div class="modal-actions">${footer}</div>
  </form>`;
  if (description) modal.setAttribute('aria-describedby', 'modal-description');
  else modal.removeAttribute('aria-describedby');
  enhanceComboboxes();
  modal.showModal();
  hydrateProcessFileLinks(modal);
  modal.querySelectorAll('[data-close]').forEach(button => button.onclick = () => modal.close());
  const form = modal.querySelector('form');
  const notice = form.querySelector('.modal-notice');
  form.oninput = event => {
    event.target.removeAttribute('aria-invalid');
    if (!form.querySelector('[aria-invalid="true"]')) notice.replaceChildren();
  };
  form.onsubmit = async event => {
    event.preventDefault();
    const invalid = form.querySelector(':invalid');
    if (invalid) {
      const label = invalid.labels?.[0];
      const field = label ? [...label.childNodes].filter(node => node.nodeType === Node.TEXT_NODE).map(node => node.textContent).join('').trim() : '';
      invalid.setAttribute('aria-invalid', 'true');
      notice.innerHTML = alertMarkup(invalid.validity.valueMissing ? '请补齐必填字段' : '请检查填写内容', {
        variant: 'warning', description: field ? `${field}：${invalid.validationMessage}` : invalid.validationMessage
      });
      (workbenchComboboxes.get(invalid)?.input || invalid).focus();
      return;
    }
    notice.replaceChildren();
    const submitButton = form.querySelector('button[type="submit"]');
    if (submitButton) submitButton.disabled = true;
    try {
      await onSubmit?.(new FormData(form));
    } catch (_) {
      showAlert('保存失败，请重试。', 'error');
    } finally {
      if (modal.open && submitButton?.isConnected) submitButton.disabled = false;
    }
  };
}
modal.addEventListener('click', event => { if (event.target === modal) modal.close(); });

const workspaceShell = document.querySelector('.workspace-shell');
const workspaceSidebar = document.querySelector('#workspace-sidebar');
const workspaceContent = document.querySelector('.workspace-content');
const workspaceActions = document.querySelector('#workspace-actions');
const workspaceToggle = document.querySelector('#workspace-toggle');
const workspaceScrim = document.querySelector('.workspace-scrim');
const narrowWorkspace = window.matchMedia('(max-width: 820px)');
const workspaceTopbar = document.querySelector('.workspace-topbar');
const topbarSizeObserver = new ResizeObserver(() => {
  workspaceTopbar.parentElement.style.setProperty('--workspace-topbar-height', `${workspaceTopbar.offsetHeight}px`);
});
topbarSizeObserver.observe(workspaceTopbar);
const mainNavLinks = [...workspaceSidebar.querySelectorAll('[data-nav]')];
const pageNavLinks = [...workspaceSidebar.querySelectorAll('[data-page]')];
let desktopSidebarOpen = true;

function setSidebarOpen(open) {
  if (!narrowWorkspace.matches) desktopSidebarOpen = open;
  workspaceShell.classList.toggle('sidebar-closed', !open);
  workspaceSidebar.inert = !open;
  workspaceContent.inert = narrowWorkspace.matches && open;
  workspaceToggle.setAttribute('aria-expanded', String(open));
  workspaceToggle.setAttribute('aria-label', open ? '收起侧栏' : '展开侧栏');
  workspaceScrim.hidden = !narrowWorkspace.matches || !open;
}

function closeMobileSidebar() {
  if (!narrowWorkspace.matches || workspaceSidebar.inert) return;
  setSidebarOpen(false);
  workspaceToggle.focus();
}

workspaceToggle.onclick = () => {
  if (narrowWorkspace.matches && !workspaceSidebar.inert) closeMobileSidebar();
  else {
    setSidebarOpen(workspaceSidebar.inert);
    if (narrowWorkspace.matches) workspaceSidebar.querySelector('.brand').focus();
  }
};
workspaceScrim.onclick = closeMobileSidebar;
narrowWorkspace.addEventListener('change', () => setSidebarOpen(!narrowWorkspace.matches && desktopSidebarOpen));
workspaceSidebar.addEventListener('click', event => {
  if (event.target.closest('a[href^="#"]')) closeMobileSidebar();
});
workspaceSidebar.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMobileSidebar();
});
setSidebarOpen(!narrowWorkspace.matches);

function render() {
  const route = location.hash.slice(1) || 'samples';
  const isOrder = route.startsWith('order/');
  const order = isOrder ? currentOrder() : null;
  if (isOrder && !order) { location.hash = 'samples'; return; }
  if (route === 'orders/details') { location.replace('#orders'); return; }
  if (route === 'assets/employees') { location.replace('#settings/roles'); return; }
  const fromLibrary = route === 'sample-library' || (order?.kind === 'sample' && route.endsWith('/confirmation'));
  const routeSection = fromLibrary ? 'samples' : order ? (order.kind === 'sample' ? 'samples' : 'orders')
    : route.startsWith('quotation-management/') ? 'quotations' : route.split('/')[0];
  const page = fromLibrary ? 'sample-library' : order ? (order.kind === 'sample' ? 'sample-details' : 'orders') : ({
    'samples/details': 'sample-details', 'samples/ready': 'samples',
    'quotation-management/singles': 'quotation-management', 'quotation-management/batches': 'quotation-management'
  }[route] || route);
  const pageLink = pageNavLinks.find(link => link.dataset.page === page || link.hash === `#${route}`
    || (link.dataset.page === 'customers' && route.startsWith('assets/customers/')));
  const isStyleArchive = route === 'assets/styles';
  const section = routeSection === 'assets' && ['fabric-purchases', 'trim-purchases'].includes(pageLink?.dataset.page)
    ? 'purchases' : routeSection;
  if (routeSection === 'assets' && !pageLink && !isStyleArchive) { location.replace('#assets'); return; }
  if (section === 'settings' && !pageLink) { location.replace('#settings/roles'); return; }

  for (const link of mainNavLinks) {
    const current = link.dataset.nav === section;
    link.classList.toggle('active', current);
    if (current && !pageLink) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  for (const link of pageNavLinks) {
    if (link === pageLink) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const sectionLink = mainNavLinks.find(link => link.dataset.nav === section);
  updateQuotationNavigation();
  const pageTitle = section === 'settings' ? '设置' : sectionLink?.textContent.trim() || '打样工作台';
  const parentHref = section === 'settings' ? '#settings/roles' : sectionLink?.hash || '#samples';
  const samplePageTitles = { samples: '打样进度总览', 'sample-details': '打样详情' };
  const subTitle = isStyleArchive ? '款式' : pageLink?.textContent.trim() || samplePageTitles[page] || (order?.kind === 'production' ? order.name || order.id : '');
  const [, , customerId, customerTab] = route.split('/');
  const customer = route.startsWith('assets/customers/')
    ? state.assets.find(asset => asset.id === customerId && asset.category === '客户')
    : null;
  const levels = subTitle ? [[pageTitle, parentHref], [subTitle]] : [[pageTitle]];
  if (customer || (order && fromLibrary)) {
    levels.at(-1).push(pageLink.hash);
    levels.push([customer ? customer.name : '确认记录']);
  }
  document.querySelector('#workspace-location').innerHTML = levels.map(([title, href]) => href
    ? `<a href="${e(href)}">${e(title)}</a>` : `<strong aria-current="page">${e(title)}</strong>`)
    .join('<span class="workspace-path-divider" aria-hidden="true">/</span>');
  if (route === 'quotations') {
    renderQuotationCalculator();
    return;
  }
  workspaceActions.replaceChildren();
  if (route.startsWith('quotation-management/')) renderQuotationManagement(route.split('/')[1]);
  else if (order) renderDetail(order);
  else if (route.startsWith('assets/customers/')) {
    renderCustomerHistory(customer, customerTab);
  } else if (routeSection === 'assets' || page === 'settings/roles') {
    assetFilter = pageLink?.dataset.asset || (isStyleArchive ? '款式' : '员工角色');
    renderAssets(subTitle);
  } else if (page === 'settings/development') renderDevelopmentDocs();
  else if (page === 'settings/logs') renderOperationLog();
  else if (page === 'sample-library') renderSampleLibrary();
  else if (page === 'sample-details' || page === 'orders') renderDetailIndex(section === 'samples');
  else renderHome();
}

function updateQuotationNavigation() {
  const quoteNavigation = mainNavLinks.find(link => link.dataset.nav === 'quotations');
  quoteNavigation.closest('.workspace-nav-group').hidden = Boolean(state.employee && !canUseQuotationCalculator());
}

function renderHome() {
  rememberDraft();
  const gridOptions = `<div class="sample-grid-options" role="group" aria-label="每行样衣数量">
    ${sampleGridOptions.map((columns, index) => {
      const label = `每行 ${columns} 个`;
      const divisions = index + 1;
      const gap = 1.75;
      const tileSize = (16 - gap * (divisions - 1)) / divisions;
      const tiles = Array.from({ length: divisions ** 2 }, (_, tile) => {
        const x = 2 + (tile % divisions) * (tileSize + gap);
        const y = 2 + Math.floor(tile / divisions) * (tileSize + gap);
        return `<rect x="${x}" y="${y}" width="${tileSize}" height="${tileSize}" rx=".6"/>`;
      }).join(' ');
      return `<button type="button" data-sample-columns="${columns}" aria-label="${label}" title="${label}" aria-pressed="${columns === sampleGridColumns}">
        <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
          ${tiles}
        </svg>
      </button>`;
    }).join('')}
  </div>`;
  app.innerHTML = `<h1 class="sr-only">打样进度总览</h1>
    <div class="toolbar">${gridOptions}<div class="toolbar-actions"><input class="search" id="order-search" aria-label="搜索产前样" placeholder="搜索客户、名称或编号"><button class="primary" data-action="new">＋ 新建产前样</button></div></div><div id="order-results"></div>`;
  renderSampleList('');
  const search = document.querySelector('#order-search');
  search.oninput = () => renderSampleList(search.value);
  const choices = [...app.querySelectorAll('[data-sample-columns]')];
  choices.forEach(button => button.onclick = () => {
    const columns = Number(button.dataset.sampleColumns);
    if (columns === sampleGridColumns) return;
    sampleGridColumns = columns;
    choices.forEach(choice => {
      const selected = choice === button;
      choice.setAttribute('aria-pressed', String(selected));
    });
    renderSampleList(search.value);
  });
}

function renderPagedList(target, items, pageSize, renderPage, onPageRendered) {
  const pageCount = Math.ceil(items.length / pageSize);
  function showPage(page, moveFocus = false) {
    const start = (page - 1) * pageSize;
    const visibleItems = items.slice(start, start + pageSize);
    target.innerHTML = renderPage(visibleItems);
    onPageRendered?.(visibleItems);
    if (pageCount < 2) return;
    const pages = [...new Set([1, page - 1, page, page + 1, pageCount])]
      .filter(number => number >= 1 && number <= pageCount);
    const chevron = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>';
    const numbers = pages.map((number, index) =>
      `${number - pages[index - 1] > 1 ? '<li class="pagination-ellipsis" aria-hidden="true">…</li>' : ''}
       <li><button type="button" data-page="${number}" aria-label="第 ${number} 页"${number === page ? ' aria-current="page"' : ''}>${number}</button></li>`).join('');
    target.insertAdjacentHTML('beforeend', `<nav class="pagination" aria-label="列表分页"><ul>
      <li><button type="button" class="pagination-previous" data-page="${page - 1}" aria-label="上一页"${page === 1 ? ' disabled' : ''}>${chevron}<span>上一页</span></button></li>
      ${numbers}
      <li><button type="button" data-page="${page + 1}" aria-label="下一页"${page === pageCount ? ' disabled' : ''}><span>下一页</span>${chevron}</button></li>
    </ul></nav>`);
    const pagination = target.querySelector('.pagination');
    pagination.addEventListener('click', event => {
      const button = event.target.closest('button[data-page]');
      if (button && !button.disabled && Number(button.dataset.page) !== page) showPage(Number(button.dataset.page), true);
    });
    if (moveFocus) {
      const list = target.firstElementChild;
      list.tabIndex = -1;
      list.focus({ preventScroll: true });
      list.scrollIntoView({ block: 'start' });
    }
  }
  showPage(1);
}

function renderDirectory(title, columns, entries, empty, searchable = false, toolbarAction = '') {
  app.innerHTML = `<h1 class="sr-only">${e(title)}</h1>
    ${searchable ? `<div class="toolbar"><input class="search" type="search" aria-label="搜索名称、客户或编号" placeholder="搜索名称、客户或编号">${toolbarAction}</div>` : ''}
    <div id="directory-results" class="panel panel-body"></div>`;
  const target = document.querySelector('#directory-results');
  const renderRows = rows => renderPagedList(target, rows, 12, page => page.length
    ? `<div class="readonly-table-wrap"><table class="readonly-table directory-table" aria-label="${e(title)}">
        <thead><tr>${columns.map(column => `<th scope="col">${e(column)}</th>`).join('')}</tr></thead>
        <tbody>${page.map(entry => `<tr>${entry.cells.map(cell => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody>
      </table></div>`
    : `<div class="empty">${e(empty)}</div>`);
  if (searchable) app.querySelector('input').oninput = event => {
    const term = event.target.value.trim().toLowerCase();
    renderRows(entries.filter(entry => entry.search.includes(term)));
  };
  renderRows(entries);
}

function renderDetailIndex(isSample) {
  rememberDraft();
  const label = isSample ? '打样详情' : '大货工作台';
  const entries = state.orders.filter(order => order.kind === (isSample ? 'sample' : 'production')).map(order => ({
    search: `${order.name} ${order.customer} ${order.id}`.toLowerCase(),
    cells: [`<a href="#order/${e(order.id)}">${e(order.name)}</a>`, e(order.customer), e(order.id), e(dateLabel(order.due))]
  }));
  const toolbarAction = isSample ? '' : '<button type="button" data-action="choose-sample">从产前样安排生产</button>';
  renderDirectory(label, [isSample ? '款式' : '订单', '客户', '编号', '交期'], entries, '暂无符合条件的项目。', true, toolbarAction);
}

function renderOperationLog() {
  rememberDraft();
  const logs = state.orders.flatMap(order => (order.events || []).map(event => ({
    ...event, object: `<a href="#order/${e(order.id)}">${e(order.name)}</a>`
  })));
  for (const customer of state.assets) {
    for (const quote of customer.quotationHistory || []) {
      logs.push({
        at: quote.savedAt, employee: quote.employee, text: '保存报价单',
        object: `<a href="#assets/customers/${e(customer.id)}/quotes">${e(quote.style)}</a>`
      });
    }
  }
  for (const purchase of state.purchases || []) {
    const object = e(purchase.id);
    logs.push({ ...purchase, at: purchase.createdAt, text: '创建采购单', object });
    if (purchase.updatedAt) logs.push({ ...purchase.updatedBy, at: purchase.updatedAt, text: '编辑采购单', object });
    if (purchase.cancelledAt) logs.push({ ...purchase.cancelledBy, at: purchase.cancelledAt, text: '作废采购单', object });
    for (const line of purchase.lines) {
      for (const movement of line.movements) {
        logs.push({ ...movement, text: `${purchaseMovementLabels[movement.type]} · ${line.name}`, object });
      }
    }
  }
  logs.sort((left, right) => new Date(right.at) - new Date(left.at));
  renderDirectory('操作日志', ['时间', '员工', '项目 / 报价', '操作'], logs.map(log => ({
    cells: [e(log.at ? timeLabel(log.at) : '—'), e(actorLabel(log)), log.object, e(log.text)]
  })), '暂无项目或报价操作记录。');
}

function renderSampleList(query) {
  const term = query.toLowerCase();
  const readyOnly = location.hash === '#samples/ready';
  const samples = state.orders.filter(order => order.kind === 'sample'
    && (!readyOnly || canArrangeProduction(order))
    && `${order.name} ${order.customer} ${order.id}`.toLowerCase().includes(term));
  renderSampleCards(document.querySelector('#order-results'), samples);
}

function isMadeSample(sample) {
  return sample?.kind === 'sample' && taskCompleted(sample, 'sample');
}

function trackingStatus(sample) {
  return taskCompleted(sample, 'customer') ? '客户已确认' : sample.tracking?.status || '待登记';
}

function renderSampleCards(target, samples, inLibrary = false) {
  samples.sort((left, right) => (left.galleryPosition ?? -1) - (right.galleryPosition ?? -1));
  const emptyText = inLibrary ? '暂无符合条件的实物样衣。产前样制作完成后会出现在这里。' : '暂无符合条件的产前样';
  const layout = inLibrary ? '' : ` data-columns="${sampleGridColumns}" style="--sample-columns: ${sampleGridColumns}"`;
  renderPagedList(target, samples, inLibrary ? 12 : sampleGridColumns * 2, page => page.length ? `<div class="sample-grid"${layout}>${page.map(sample => {
    const cover = sample.cover;
    const href = `#order/${e(sample.id)}${inLibrary ? '/confirmation' : ''}`;
    return `<article class="sample-card">
      <a class="sample-photo" href="${href}" aria-label="查看${e(sample.name)}">
        ${cover ? `<img src="${e(cover)}" alt="${e(sample.name)}" loading="lazy"><span class="photo-fallback">照片加载失败</span>` : '<span class="photo-empty">暂无样衣照片</span>'}
      </a>
      <a class="sample-info" href="${href}">
        <div class="sample-title"><h2>${e(sample.name)}</h2>${inLibrary
          ? `<span class="stage-tag">${trackingStatus(sample)}</span>`
          : `<span class="stage-tag sample-stage-tag ${sampleTabClasses[currentSampleTab(sample)]}">${sampleTabs[currentSampleTab(sample)]}</span>`}</div>
        <p class="sample-customer">${e(sample.customer || '客户待填写')}</p>
        <p class="sample-due">${inLibrary ? e(sample.tracking?.location || '存放位置待登记') : sample.due ? '打样交期 ' + dateLabel(sample.due) : '打样交期待定'}</p>
      </a>
      ${inLibrary ? '' : `<div class="sample-card-actions">
        <button data-action="edit-order" data-id="${e(sample.id)}" aria-label="编辑${e(sample.name)}" title="编辑"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="icons/sprite.svg#edit"/></svg></button>
        <button class="danger-text" data-action="delete-sample" data-id="${e(sample.id)}" aria-label="删除${e(sample.name)}" title="删除"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="icons/sprite.svg#trash"/></svg></button>
      </div>`}
      ${inLibrary ? `<div class="sample-library-actions"><button class="small" data-action="track-sample" data-id="${e(sample.id)}">登记样衣</button><a class="link" href="${href}">确认记录 ›</a></div>` : ''}
    </article>`;
  }).join('')}</div>` : `<div class="empty">${emptyText}</div>`);
  target.addEventListener('error', handleSamplePhotoError, true);
}

function handleSamplePhotoError(event) {
  const image = event.target;
  if (!image.matches('.sample-photo img')) return;
  image.hidden = true;
  image.parentElement.classList.add('photo-failed');
}

function renderSampleLibrary(query = '') {
  rememberDraft();
  const samples = state.orders.filter(isMadeSample);
  const filters = ['全部样衣', '待寄样', '待客户确认', '客户已确认', '无需客户确认'];
  app.innerHTML = `<h1 class="sr-only">样衣管理</h1>
    <div class="toolbar"><div class="tabs" aria-label="样衣状态">${filters.map((status, index) => {
      const filter = index === 0 ? 'all' : status;
      return `<button data-library-filter="${filter}" class="${libraryFilter === filter ? 'selected' : ''}" aria-pressed="${libraryFilter === filter}">${status}</button>`;
    }).join('')}</div><input class="search" id="library-search" aria-label="搜索实物样衣" placeholder="搜索客户、名称、编号或位置" value="${e(query)}"></div><div id="library-results"></div>`;
  const search = document.querySelector('#library-search');
  const results = document.querySelector('#library-results');
  const updateResults = () => {
    const term = search.value.trim().toLowerCase();
    renderSampleCards(results, samples.filter(sample => (libraryFilter === 'all' || trackingStatus(sample) === libraryFilter)
      && `${sample.name} ${sample.customer} ${sample.id} ${sample.tracking?.location || ''}`.toLowerCase().includes(term)), true);
  };
  search.oninput = updateResults;
  document.querySelectorAll('[data-library-filter]').forEach(button => button.onclick = () => {
    libraryFilter = button.dataset.libraryFilter;
    renderSampleLibrary(search.value);
  });
  updateResults();
}

function trackSample(sample) {
  if (!isMadeSample(sample)) return;
  const current = sample.tracking;
  const confirmed = trackingStatus(sample) === '客户已确认';
  openModal('登记实物样衣', `<div class="form-grid">
    <label class="field">存放位置或去向<input name="location" maxlength="100" value="${e(current?.location)}" placeholder="例如 样衣间 A2 架、已寄客户"></label>
    <label class="field">客户确认状态${confirmed ? '<input value="客户已确认" readonly>' : `<select name="status">${sampleTrackingStatuses.map(status => `<option ${current?.status === status ? 'selected' : ''}>${status}</option>`).join('')}</select>`}</label>
    <label class="field full">备注<textarea name="note" maxlength="1000" placeholder="例如 寄样日期、快递单号或待确认事项">${e(current?.note)}</textarea></label>
  </div>`, '保存登记', form => {
    sample.tracking = { location: form.get('location').trim(), status: form.get('status') || current?.status, note: form.get('note').trim(), ...recordActor(), at: now() };
    log(sample, '更新实物样衣登记');
    const saved = save();
    modal.close();
    renderSampleLibrary(document.querySelector('#library-search').value);
    if (saved) showAlert('样衣登记已保存', 'success');
  });
}

function attachmentHTML(file) {
  const name = file.storageKey ? `<a data-process-file-key="${e(file.storageKey)}" target="_blank">${e(file.name)}</a>` : e(file.name);
  return `<span class="attachment">${file.data ? `<img src="${e(file.data)}" alt="${e(file.name)}">` : '▤'}${name}${file.metadataOnly ? ' · 文件名记录' : ''}</span>`;
}
function processFilesHTML(files = []) {
  if (!files.length) return '<p class="source-note">设计师可上传客户现成的 PDF 工艺单。一个工艺单可以包含多个单品。</p>';
  return `<div class="process-files" aria-label="已上传工艺单">${files.map(file => file.data || file.storageKey
    ? `<a class="process-file" ${file.storageKey ? `data-process-file-key="${e(file.storageKey)}"` : `href="${e(file.data)}" download="${e(file.name)}"`} target="_blank"><span class="file-icon">PDF</span><span><strong>${e(file.name)}</strong><small>${e(file.sizeLabel || (file.size ? `${Math.ceil(file.size / 1024 / 1024)} MB · PDF 工艺单` : 'PDF 工艺单'))}</small></span><span class="process-file-action">查看</span></a>`
    : `<div class="process-file"><span class="file-icon">PDF</span><span><strong>${e(file.name)}</strong><small>文件名已记录，原文件未保存</small></span></div>`).join('')}</div>`;
}
function taskCard(order, key, content, extra = '', heading) {
  const task = TASKS.find(item => item.key === key);
  const done = taskCompleted(order, key);
  const missing = missingLabels(order, key);
  return `<section class="deliverable"><div class="deliverable-header"><span class="file-icon">${key === 'pattern' ? '版' : key === 'bom' ? '料' : '单'}</span><div><div class="deliverable-title">${e(heading || task.label)}</div><div class="deliverable-sub">${e(staffFunctionName(task.role))}</div></div><span class="badge ${done ? 'done' : 'pending'}">${done ? '已确认' : '待处理'}</span></div><div class="deliverable-content">${content}</div><div class="deliverable-footer">${extra}${!done ? `<button class="small" data-action="task" data-key="${key}" title="${missing ? `待完成 ${e(missing)}` : '补充结果并确认'}">${missing ? '查看待补齐项' : '补充并确认'}</button>` : '<span class="tiny muted">已记录</span>'}</div></section>`;
}
function bomHTML(order, printable = false) {
  if (!order.bom.length) return '<p>将供应商报价、材料照片或规格信息补充到样衣，提取并确认本次使用的面辅料。</p>';
  const table = `<table class="bom-table${printable ? '' : ' readonly-table'}" aria-label="面辅料清单"><thead><tr><th scope="col">材料 / 规格</th><th scope="col">单件用量</th><th scope="col">供应商</th></tr></thead><tbody>${order.bom.map(item => `<tr><td>${order.kind === 'sample' && !printable ? `<button class="link" data-action="bom-item" data-id="${e(item.id)}">${e(item.name)}</button>` : e(item.name)}<small>${e(item.spec || '规格待补充')} · ${e(item.code || '货号待补充')}</small></td><td>${item.amount ? e(item.amount) + ' ' + e(item.unit) : '待补充'}</td><td>${e(item.supplier || '待确认')}</td></tr>`).join('')}</tbody></table>`;
  return printable ? table : `<div class="readonly-table-wrap">${table}</div>`;
}
function phaseContent(order, phase) {
  switch (phase) {
    case 2: return taskCard(order, 'bulk', bomHTML(order) + `<p style="margin-top:12px">按本次 ${money(order.quantity)} 件的数量核对材料需求，补充大货采购和到料情况。</p>`) + taskCard(order, 'outsource', `<p>${order.factory ? '外发工厂 ' + e(order.factory) : '记录外发工厂、交期资料和生产反馈。'}\n外发依据为确认样衣、最终工艺单及相关生产资料。</p>`);
    case 3: return taskCard(order, 'qcInternal', '<p>上传检验结果、问题照片及返修复检记录。</p>') + taskCard(order, 'qcCustomer', '<p>交付后记录客户检验反馈和处理结果。</p>');
    case 4: {
      const due = order.quote * order.quantity;
      const amount = value => `¥${quoteMoney.format(value)}`;
      return taskCard(order, 'payment', readOnlyFields([
        ['应收', amount(due)], ['已收', amount(order.received)]
      ], '收款明细', ['待收', amount(Math.max(0, due - order.received))]));
    }
    default: return '';
  }
}
function isSampleStepDone(order, step) {
  if (step === 'materials') return taskCompleted(order, 'materials');
  return taskCompleted(order, step === 'sample' ? 'final' : step);
}

function isSampleStepLocked(order, step) {
  const entryTask = step === 'materials' ? 'bom' : step;
  return prerequisites(order, entryTask).length > 0;
}

const sampleTabs = { quote: '报价', preparation: '打样准备', development: '开发样', sample: '产前样' };
const sampleTabClasses = { quote: 'sample-stage-quote', preparation: 'sample-stage-preparation', development: 'sample-stage-development', sample: 'sample-stage-sample' };

function sampleTabState(order, tab) {
  const steps = tab === 'preparation' ? samplePreparationSteps : [tab];
  if (isSampleStepLocked(order, steps[0])) return 'locked';
  return steps.every(step => isSampleStepDone(order, step)) ? 'complete' : 'pending';
}

function samplePreparationProgress(order) {
  return samplePreparationSteps.filter(step => isSampleStepDone(order, step)).length;
}

function currentSampleTab(order) {
  if (sampleTabState(order, 'quote') !== 'complete') return 'quote';
  if (sampleTabState(order, 'preparation') !== 'complete') return 'preparation';
  return taskCompleted(order, 'sample') ? 'sample' : 'development';
}

function canConvertDevelopmentRound(order, index) {
  return order.kind === 'sample' && !order.paused && !taskCompleted(order, 'sample')
    && Boolean(order.developmentRounds?.[index]?.completedAt) && prerequisites(order, 'development').length === 0;
}

function renderSampleFlow(order, activeTab) {
  const lastTab = taskCompleted(order, 'sample') ? 'sample' : 'development';
  const prepared = samplePreparationProgress(order);
  const converted = lastTab === 'sample';
  const developmentCompleted = (order.developmentRounds || []).some(round => round.completedAt);
  const canConvert = (order.developmentRounds || []).some((round, index) => canConvertDevelopmentRound(order, index));
  const switchHint = order.paused ? '恢复打样后可转换' : '确认一轮开发样后可转换';
  return `<div class="sample-flow-bar">
    <div class="sample-flow" data-converted="${converted}" role="tablist" aria-label="打样流程">${['quote', 'preparation', lastTab].map(tab => {
      const stageState = sampleTabState(order, tab);
      const status = tab === 'development' && stageState !== 'locked' && developmentCompleted ? 'complete' : stageState;
      const selected = tab === activeTab;
      const description = {
        quote: status === 'complete' ? '客户已接受报价' : '待客户接受报价',
        preparation: `<span class="sample-prep-nodes">${samplePreparationSteps.map(step => {
          const done = isSampleStepDone(order, step);
          return `<span class="sample-prep-node" data-confirmed="${done}"><span>${sampleStepLabels[step]}</span>
            <small>${done ? '✓ 已确认' : status === 'locked' ? '未解锁' : '待确认'}</small></span>`;
        }).join('')}</span>`,
        development: status === 'locked' ? '准备完成后解锁' : status === 'complete' ? (canConvert ? '可转为产前样' : '已确认') : '按轮记录样衣',
        sample: Number.isInteger(order.preProductionRound) ? `由第 ${order.preProductionRound + 1} 轮转为` : status === 'complete' ? '已确认归档' : '待确认归档'
      }[tab];
      return `<button type="button" role="tab" class="${sampleTabClasses[tab]}" id="sample-tab-${tab}" aria-controls="sample-tab-panel" aria-selected="${selected}" tabindex="${selected ? 0 : -1}" data-sample-step="${tab}" data-step-state="${status}"${status === 'locked' ? ' disabled' : ''}>
        <span class="sample-step-title">${sampleTabs[tab]}${tab === 'preparation' ? ` <small class="sample-prep-count">${prepared}/3</small>` : ''}</span>
        <span class="sample-step-description">${description}</span>
      </button>`;
    }).join('')}</div>
    <div class="sample-conversion">
      <button type="button" class="sample-conversion-switch" role="switch" aria-label="转为产前样" aria-checked="${converted}" data-action="convert-sample-round"${converted || !canConvert ? ' disabled' : ''}${!converted && !canConvert ? ` aria-describedby="sample-conversion-hint" title="${switchHint}"` : ''}>
        <span class="sample-switch-track" aria-hidden="true"></span><span aria-hidden="true">${converted ? '已转为产前样' : '转为产前样'}</span>
      </button>
      ${!converted && !canConvert ? `<span id="sample-conversion-hint" class="sr-only">${switchHint}</span>` : ''}
    </div>
  </div>`;
}

function sampleQuoteOptions(order) {
  return state.assets.filter(asset => asset.category === '客户' && assetNameKey(asset.name) === assetNameKey(order.customer))
    .flatMap(customer => (customer.quotationHistory || []).map(quote => ({ customer, quote })));
}

function sampleLinkedQuote(order) {
  if (order.linkedQuote) {
    const { customerId, quoteId } = order.linkedQuote;
    const customer = state.assets.find(asset => asset.category === '客户' && asset.id === customerId);
    const quote = customer?.quotationHistory?.find(entry => entry.id === quoteId);
    return quote ? { customer, quote } : null;
  }
  const code = /^TEST-SY-(0[123])$/.exec(order.id)?.[1];
  return code ? sampleQuoteOptions(order).find(({ quote }) => quote.id === `TEST-Q-${code}`) : null;
}

function sampleQuoteContent(order) {
  const linked = sampleLinkedQuote(order);
  const quote = linked?.quote;
  const options = sampleQuoteOptions(order);
  const details = quote && canUseQuotationCalculator()
    ? `<button type="button" class="task-row" data-action="history-quote" data-customer="${e(linked.customer.id)}" data-id="${e(quote.id)}">
        <span><strong>${e(quote.style)}</strong><small>${e(quote.quoteNumber || quote.id)} · ${money(quote.quantity)} 件</small></span><span>查看单品报价明细 ›</span>
      </button>`
    : `<p>${quote ? '已关联报价单' : '暂无关联报价单'}</p>`;
  const actions = canUseQuotationCalculator()
    ? `${options.length ? '<button type="button" class="small" data-action="link-sample-quote">关联报价单</button>' : '<a class="link" href="#quotations">前往报价计算器</a>'}
       ${!order.tasks.quote ? '<button type="button" class="small" data-action="edit-quote">录入报价</button>' : ''}`
    : '';
  return taskCard(order, 'quote', details + readOnlyFields([
    ['项目报价单价', order.quote ? `¥${quoteMoney.format(order.quote)} / 件` : '待填写'],
    ['预计生产数量', order.quantity ? money(order.quantity) + ' 件' : '待定']
  ], '项目报价'), actions);
}

function linkSampleQuote(order) {
  if (!requireQuotationPermission()) return;
  const choices = sampleQuoteOptions(order);
  const current = sampleLinkedQuote(order)?.quote.id;
  openModal('关联报价单', `<label class="field">选择报价单<select name="quote" required>
    <option value="">请选择</option>${choices.map(({ quote }, index) => `<option value="${index}"${quote.id === current ? ' selected' : ''}>${e(quote.style)} · ${e(quote.quoteNumber || quote.id)}</option>`).join('')}
  </select></label>`, '保存关联', form => {
    if (!requireQuotationPermission()) return;
    const choice = choices[Number(form.get('quote'))];
    if (!choice) return;
    const { customer, quote } = choice;
    const previous = { ...order };
    order.linkedQuote = { customerId: customer.id, quoteId: quote.id };
    if (!taskCompleted(order, 'quote') && quote.unitPrice > 0) order.quote = quote.unitPrice;
    order.events = [...order.events];
    log(order, `关联单品报价明细 ${quote.quoteNumber || quote.id}`);
    if (!save()) { Object.assign(order, previous); if (!previous.linkedQuote) delete order.linkedQuote; return; }
    modal.close();
    renderDetail(order);
  });
}

function sampleAttachmentLinks(files = []) {
  return files.length ? `<ul class="sample-file-list">${files.map(file =>
    `<li><a data-process-file-key="${e(file.storageKey)}" download="${e(file.name)}" aria-disabled="true">${e(file.name)}</a></li>`).join('')}</ul>` : '';
}

const sampleUploadTypes = {
  pattern: { label: '上传 DXF 文件', accept: '.dxf', extensions: /\.dxf$/i, property: 'patternFiles' },
  bom: { label: '上传 BOM 明细', accept: '.xlsx,.xls,.csv,.pdf', extensions: /\.(xlsx?|csv|pdf)$/i, property: 'bomFiles' },
  development: { label: '上传本轮样衣图片', accept: 'image/jpeg,image/png,image/webp', extensions: /\.(jpe?g|png|webp)$/i, property: 'developmentRounds' }
};

function uploadSampleFiles(order, key, roundIndex) {
  if (order.kind !== 'sample' || !requireTaskPrerequisites(order, key)) return;
  const { label, accept, extensions, property } = sampleUploadTypes[key];
  const isRound = key === 'development';
  const existingRound = isRound && roundIndex !== undefined ? order.developmentRounds?.[roundIndex] : null;
  if (isRound && (roundIndex !== undefined ? !existingRound : taskCompleted(order, 'sample') || order.paused)) return;
  const title = isRound ? (existingRound ? `补充第 ${roundIndex + 1} 轮` : '新增开发样轮次') : label;
  openModal(title, `<label class="field">${isRound ? '样衣照片（选填）' : '选择文件'}<input name="files" type="file" accept="${accept}" multiple ${isRound ? '' : 'required'}></label>
    ${isRound ? `<label class="field">本轮记录（选填）<textarea name="note" maxlength="1000" placeholder="记录本轮修改或反馈">${e(existingRound?.note || '')}</textarea></label>` : ''}`, '保存', async form => {
    if (!requireTaskPrerequisites(order, key)) return;
    const files = form.getAll('files').filter(file => file.name);
    if ((!isRound && !files.length) || files.some(file => !file.size || !extensions.test(file.name)
      || (isRound && file.type && !['image/jpeg', 'image/png', 'image/webp'].includes(file.type)))) {
      showAlert(`请选择有效文件（${accept}）。`);
      return;
    }
    const dialogForm = modal.querySelector('form');
    const uploads = files.map(file => ({ key: uid('sample-file'), file }));
    const keys = uploads.map(upload => upload.key);
    try {
      await storeProcessFiles(uploads);
      if (!modal.open || !dialogForm.isConnected) {
        await deleteProcessFiles(keys);
        return;
      }
      const entries = uploads.map(({ key, file }) => ({ storageKey: key, name: file.name, size: file.size }));
      const next = { ...order, tasks: { ...order.tasks }, events: [...order.events] };
      const existing = order[property] || [];
      if (isRound) {
        const note = form.get('note').trim();
        next[property] = existingRound
          ? existing.map((round, index) => index === roundIndex ? { ...round, note, files: [...round.files, ...entries] } : round)
          : [...existing, { files: entries, note, at: now(), ...recordActor() }];
      } else {
        next[property] = [...existing, ...entries];
        invalidate(next, key);
      }
      const message = isRound ? (existingRound ? `补充第 ${roundIndex + 1} 轮开发样` : `新增第 ${next[property].length} 轮开发样`) : label;
      if (!saveSampleRoundChange(order, next, message)) {
        await deleteProcessFiles(keys);
        return;
      }
    } catch (_) {
      await deleteProcessFiles(keys).catch(() => {});
      showAlert('文件未能保存，请重试。', 'error');
      return;
    }
    modal.close();
    renderDetail(order);
  });
}

function samplePreparationContent(order) {
  const uploadButton = (key, label) => `<button type="button" class="small" data-action="upload-sample-files" data-key="${key}">${label}</button>`;
  const materialsDone = taskCompleted(order, 'materials');
  const bomDone = taskCompleted(order, 'bom');
  return `<div class="sample-preparation-cards">
    ${taskCard(order, 'process', processFilesHTML(order.processFiles) + (order.process ? `<p class="process-note">${e(order.process)}</p>` : ''),
      '<button type="button" class="small" data-action="edit-process">上传工艺单</button>', '工艺单')}
    ${taskCard(order, 'pattern', `<p>${e(order.pattern || '暂无版型版本')}</p>` + sampleAttachmentLinks(order.patternFiles),
      uploadButton('pattern', '上传 DXF'), '制版')}
    ${taskCard(order, bomDone ? 'materials' : 'bom', sampleAttachmentLinks(order.bomFiles) + bomHTML(order)
      + (bomDone && !materialsDone ? '<p>请确认面辅料已到位。</p>' : ''),
      uploadButton('bom', '上传 BOM 明细') + '<button type="button" class="small" data-action="add-bom-item">添加材料</button>', '配料')}
  </div>`;
}

function sampleRoundMarkup(round, index, actions = '') {
  return `<section class="sample-round">
    <header><h3>第 ${index + 1} 轮</h3>
      <span>${round.completedAt ? '已确认完成' : '待确认'} · ${e(timeLabel(round.at))} · ${e(actorLabel(round))}</span>
    </header>
    ${round.note ? `<p>${e(round.note)}</p>` : ''}
    ${round.files.length ? `<div class="sample-round-photos">${round.files.map(file => `<figure>
      <img ${file.storageKey ? `data-process-file-key="${e(file.storageKey)}"` : `src="${e(file.src)}"`} alt="${e(file.name)}" loading="lazy">
      <figcaption><a ${file.storageKey ? `data-process-file-key="${e(file.storageKey)}" aria-disabled="true"` : `href="${e(file.src)}"`} download="${e(file.name)}">${e(file.name)}</a></figcaption>
    </figure>`).join('')}</div>` : ''}
    ${actions ? `<div class="sample-round-actions">${actions}</div>` : ''}
  </section>`;
}

function addConversionDemoRound() {
  const order = state.orders.find(item => item.id === 'TEST-SY-CASE-DEVELOPMENT'
    && ['【测试】开发样已完成 · 待制作产前样', '【测试】开发样已完成 · 待转为产前样'].includes(item.name));
  if (!order || order.developmentRounds?.length || order.events.length || order.records.length
    || !taskCompleted(order, 'development') || taskCompleted(order, 'sample')) return;
  const next = {
    ...order, name: '【测试】开发样已完成 · 待转为产前样',
    developmentRounds: [{ at: order.created, completedAt: order.created, employee: '测试员工',
      note: '已核对样衣外观与尺寸。', files: [{ name: '开发样正面.png', src: order.cover }] }]
  };
  if (save({ ...state, orders: state.orders.map(item => item === order ? next : item) })) Object.assign(order, next);
}

function developmentRoundContent(order) {
  const rounds = order.developmentRounds || [];
  return `<div class="sample-round-toolbar"><h3>开发样轮次</h3>
    <button type="button" class="primary small" data-action="upload-sample-files" data-key="development">新增一轮</button>
  </div>${rounds.length ? rounds.map((round, index) => sampleRoundMarkup(round, index, `
    <button type="button" class="small" data-action="upload-sample-files" data-key="development" data-round="${index}">补传照片或记录</button>
    ${round.completedAt
      ? `<button type="button" class="small" data-action="convert-sample-round" data-round="${index}">将第 ${index + 1} 轮转为产前样</button>`
      : `<button type="button" class="small" data-action="confirm-sample-round" data-round="${index}">确认本轮完成</button>`}`)).join('')
    : '<p class="muted">暂无轮次。每次重新制作样衣时新增一轮。</p>'}`;
}

function preProductionRoundContent(order) {
  const rounds = order.developmentRounds || [];
  const index = order.preProductionRound;
  const adopted = rounds[index];
  const history = rounds.map((round, position) => position === index ? '' : sampleRoundMarkup(round, position)).join('');
  return `${adopted ? `<div class="sample-round-toolbar"><h3>由第 ${index + 1} 轮开发样转为产前样</h3>
    <button type="button" class="small" data-action="upload-sample-files" data-key="development" data-round="${index}">补传照片或记录</button></div>
    ${sampleRoundMarkup(adopted, index)}` : ''}
    ${history ? `<details class="sample-round"><summary>历史轮次</summary>${history}</details>` : ''}`;
}

function saveSampleRoundChange(order, next, message) {
  next.events = [...order.events];
  log(next, message);
  if (!save({ ...state, orders: state.orders.map(item => item === order ? next : item) })) return false;
  Object.assign(order, next);
  return true;
}

function confirmDevelopmentRound(order, index) {
  const rounds = order.developmentRounds || [];
  if (order.kind !== 'sample' || order.paused || taskCompleted(order, 'sample')
    || !rounds[index] || rounds[index].completedAt || !requireTaskPrerequisites(order, 'development')) return;
  const next = { ...order, developmentRounds: rounds.map((round, position) => position === index
    ? { ...round, completedAt: now(), completedBy: recordActor() } : round) };
  if (saveSampleRoundChange(order, next, `确认第 ${index + 1} 轮开发样完成`)) renderDetail(order);
}

function convertDevelopmentRound(order, index) {
  const eligible = (order.developmentRounds || []).flatMap((round, position) => canConvertDevelopmentRound(order, position) ? [position] : []);
  if (!eligible.length || (index !== undefined && !eligible.includes(index))) return;
  const chosen = index ?? (eligible.length === 1 ? eligible[0] : undefined);
  const title = chosen === undefined ? '转为产前样' : `将第 ${chosen + 1} 轮转为产前样`;
  const roundPicker = chosen === undefined ? `<label class="field">采用轮次<select name="round" required>
    <option value="">请选择</option>${eligible.map(position => `<option value="${position}">第 ${position + 1} 轮</option>`).join('')}
  </select></label>` : '';
  openModal(title, `${roundPicker}<p>选中轮次的照片和记录会带入产前样，供内部与客户确认。</p>`, '确认转换', form => {
    const index = chosen ?? Number(form.get('round'));
    if (!canConvertDevelopmentRound(order, index)) return;
    const next = { ...order, tasks: { ...order.tasks }, preProductionRound: index, madeAt: now() };
    invalidateSampleDependents(next, 'sample');
    Object.assign(next.tasks, { development: true, sample: true });
    if (!saveSampleRoundChange(order, next, `第 ${index + 1} 轮开发样转为产前样`)) return;
    modal.close();
    selectedSampleStep = 'sample';
    renderDetail(order);
  });
}

function sampleContent(order, tab) {
  switch (tab) {
    case 'quote': return sampleQuoteContent(order);
    case 'preparation': return samplePreparationContent(order);
    case 'development': return developmentRoundContent(order);
    case 'sample': return preProductionRoundContent(order)
      + taskCard(order, 'internal', '<p>记录公司内部检查结果。</p>')
      + taskCard(order, 'customer', '<p>记录客户确认结果及修改要求。</p>')
      + taskCard(order, 'final', '<p>留存确认样衣、最终工艺单、版型及 BOM。</p>');
    default: return '';
  }
}

function editQuote(order) {
  if (order.kind !== 'sample' || order.tasks.quote) return;
  if (!requireQuotationPermission()) return;
  openModal('录入报价', `<label class="field">报价单价（元 / 件）<input name="quote" type="number" min="0.01" step="0.01" required value="${order.quote || ''}"></label>`, '保存报价', form => {
    order.quote = Number(form.get('quote'));
    log(order, `录入报价 ¥${money(order.quote)} / 件，等待客户接受`, recordActor(quotationRoles()));
    save();
    modal.close();
    renderDetail(order);
  });
}

function renderDetail(order) {
  rememberDraft();
  revokeProcessFileUrls();
  const isSample = order.kind === 'sample';
  const fromLibrary = isSample && location.hash.endsWith('/confirmation');
  const subject = subjectOf(order);
  const phases = phasesFor(order);
  const phase = phases.includes(selectedPhase) ? selectedPhase : phaseOf(order);
  const workflowTab = isSample ? currentSampleTab(order) : null;
  const requestedStep = selectedSampleStep || (fromLibrary ? 'sample' : null);
  const sampleStep = isSample && ['quote', 'preparation', workflowTab].includes(requestedStep)
    && sampleTabState(order, requestedStep) !== 'locked' ? requestedStep : workflowTab;
  const linkedOrders = state.orders.filter(item => item.kind === 'production' && item.sampleId === order.id);
  const sourceSample = state.orders.find(item => item.id === order.sampleId);
  const linkedPurchases = (state.purchases || []).filter(purchase => purchase.projectId === order.id);
  const sampleReady = prerequisites(order, 'development').length === 0;
  const showPreparation = sampleStep === 'development';
  const recordLabel = isSample ? sampleTabs[sampleStep] : subject;
  const records = order.records.slice().reverse();
  app.innerHTML = `<div class="detail-top"><div><div class="detail-title"><h1>${e(order.name)}</h1><span class="stage-tag ${isSample ? sampleStatusClasses[statusOf(order)] : ''}">${statusOf(order)}</span></div><div class="detail-meta"><span>${e(order.id)}</span><span>${e(order.customer || '客户待填写')}</span>${isSample ? '' : `<span>${money(order.quantity)} 件</span>`}<span>${isSample ? '打样交期' : '生产交期'} ${dateLabel(order.due)}</span><button class="link tiny" data-action="edit-order">编辑</button></div></div><div class="detail-actions">${isSample ? `<button class="primary" data-action="repeat" ${canArrangeProduction(order) ? '' : 'disabled title="恢复项目并完成样衣确认及资料归档后安排生产"'}>安排生产</button><button data-action="toggle-sample-pause">${order.paused ? '恢复打样' : '搁置'}</button>` : ''}<button data-action="print">打印样衣工单</button></div></div>
    ${!isSample && order.sampleId ? `<div class="relation-strip">${sourceSample ? `<a href="#order/${e(sourceSample.id)}">关联样衣 · ${e(sourceSample.name)} ›</a>` : `<span>来源产前样 ${e(order.sampleId)}（已删除）</span>`}<span>采用确认版本 V${e(order.sampleVersion || 1)}</span></div>` : ''}
    ${isSample && linkedOrders.length ? `<div class="relation-strip"><span>生产订单 ${linkedOrders.length}</span>${linkedOrders.map(item => `<a href="#order/${e(item.id)}">${e(item.id)} · ${money(item.quantity)} 件 · ${statusOf(item)} ›</a>`).join('')}</div>` : ''}
    ${linkedPurchases.length ? `<div class="relation-strip"><span>采购单 ${linkedPurchases.length}</span><div class="purchase-actions">${linkedPurchases.map(purchase =>
      `<button type="button" class="link" data-action="view-purchase" data-id="${e(purchase.id)}">${e(purchase.id)} · ${purchaseStatus(purchase)}</button>`).join('')}</div></div>` : ''}
    ${isSample ? renderSampleFlow(order, sampleStep) : `<div class="phase-nav" style="--phase-count:${phases.length}">${phases.map((index, position) => { const tasks = TASKS.filter(task => task.phase === index); const complete = tasks.filter(task => order.tasks[task.key]).length; return `<button data-stage="${index}" class="${phase === index ? 'selected' : ''}"><span class="phase-mark">${complete === tasks.length ? '✓' : position + 1}</span><span class="phase-label">${PHASES[index]}<small>${complete} / ${tasks.length} 已完成</small></span></button>`; }).join('')}</div>`}
    <div class="detail-grid"><div class="column"><section class="panel"${isSample ? ` id="sample-tab-panel" role="tabpanel" aria-labelledby="sample-tab-${sampleStep}"` : ''}><div class="panel-heading${isSample ? ' sr-only' : ''}"><h2>${isSample ? sampleTabs[sampleStep] : PHASES[phase] + '资料'}</h2>${isSample ? '' : '<span class="tiny muted">团队共同维护</span>'}</div><div class="panel-body${isSample ? ' sample-stage-content' : ''}">${isSample ? sampleContent(order, sampleStep) : phaseContent(order, phase)}</div></section>
    <section class="panel" id="record-panel"><div class="panel-heading"><h2>补充${recordLabel}资料</h2><span class="tiny muted">文字、微信内容、文件</span></div><div class="composer"><textarea id="record-text" aria-label="补充${recordLabel}资料" placeholder="粘贴微信内容，或写下这次更新…"></textarea><div id="file-summary" class="file-summary"></div><div class="composer-bottom"><div class="composer-tools"><select id="record-type" aria-label="资料类型"><option>客户沟通</option><option>工艺资料</option><option>版型文件</option><option>面辅料资料</option><option>采购到料</option><option>样衣记录</option><option>质检记录</option><option>收款记录</option></select><label class="upload-button">＋ 文件<input id="record-files" type="file" multiple hidden></label></div><button class="primary small" data-action="record">保存并整理</button></div>${order.candidates.filter(item => (!isSample || sampleStep === 'preparation') && taskCompleted(order, 'quote') && !item.confirmed && !item.dismissed).map(candidate => `<div class="candidate"><h3>待核对的材料信息</h3><p>${e(candidate.name || '材料名称待补充')} · ${e(candidate.category)}\n${e(candidate.spec || '规格待确认')}<br>基于这条记录模拟提取，核对后加入 BOM 与公司资产。</p><div class="candidate-actions"><button class="small" data-action="candidate" data-id="${e(candidate.id)}">核对并采用</button><button class="small quiet" data-action="dismiss" data-id="${e(candidate.id)}">忽略</button></div></div>`).join('')}</div></section>
    <section class="panel"><div class="panel-heading"><h2>${isSample ? '项目资料' : subject + '资料'}</h2><span class="count">${records.length}</span></div><div class="panel-body">${records.length ? records.map(record => `<div class="activity"><p><strong>${e(record.type)}</strong> · ${e(actorLabel(record))}</p><p>${e(record.text)}</p>${record.files.map(attachmentHTML).join('')}<time>${timeLabel(record.at)}</time></div>`).join('') : '<div class="empty">收到的照片、文件和沟通记录会保存在这里。</div>'}</div></section></div>
    <aside class="column right-panel">${isSample && showPreparation ? `<section class="panel"><div class="panel-heading"><h2>开发样准备</h2><span class="badge ${sampleReady ? 'done' : 'pending'}">${sampleReady ? '已就位' : '待补齐'}</span></div><div class="panel-body"><div class="readiness">${samplePreparationSteps.map(step => {
      const done = isSampleStepDone(order, step);
      return `<div class="readiness-row"><span><i class="state-dot ${done ? 'done' : ''}"></i>${sampleStepLabels[step]}</span><span class="tiny muted">${done ? '已确认' : '待确认'}</span></div>`;
    }).join('')}</div><div class="notice">${sampleReady ? '三项已就位，可进入开发样。' : '工艺单、制版、配料全部完成后解锁开发样。'}</div></div></section>` : isSample ? '' : `<section class="panel"><div class="panel-heading"><h2>生产依据</h2><span class="badge done">V${e(order.sampleVersion || 1)}</span></div><div class="panel-body">${order.process ? `<p class="source-note">${e(order.process)}</p>` : ''}${order.processFiles?.length ? processFilesHTML(order.processFiles) : ''}<div class="spacer"></div><p>${e(order.pattern || '版型资料见关联样衣')}</p>${sampleAttachmentLinks(order.patternFiles)}${sampleAttachmentLinks(order.bomFiles)}</div></section>`}
    <section class="panel"><div class="panel-heading"><h2>协作记录</h2></div><div class="panel-body">${order.events.map(event => `<div class="activity"><p>${e(event.text)}</p><time>${e(actorLabel(event))} · ${timeLabel(event.at)}</time></div>`).join('')}</div></section></aside></div>`;
  hydrateProcessFileLinks(app);
  const recordPanel = document.querySelector('#record-panel');
  if (!isSample) recordPanel.parentElement.prepend(recordPanel);
  const draft = recordDrafts.get(order.id);
  const input = document.querySelector('#record-text');
  input.dataset.orderId = order.id;
  if (isSample) input.dataset.defaultType = sampleRecordTypes[sampleStep === 'preparation' ? 'materials' : sampleStep];
  input.value = draft?.text || '';
  document.querySelector('#record-type').value = draft?.type || (isSample ? sampleRecordTypes[sampleStep === 'preparation' ? 'materials' : sampleStep] : '客户沟通');
  draftFiles = [...(draft?.files || [])];
  document.querySelector('#file-summary').textContent = draftFiles.map(file => file.name + (file.metadataOnly ? '（仅记录文件名）' : '')).join('、');
  document.querySelectorAll('[data-sample-step]').forEach(button => button.onclick = () => {
    selectedSampleStep = button.dataset.sampleStep;
    renderDetail(order);
    document.querySelector('[data-sample-step][aria-selected="true"]').focus({ preventScroll: true });
  });
  app.querySelector('.sample-flow')?.addEventListener('keydown', event => {
    const tabs = [...app.querySelectorAll('[role="tab"]:not(:disabled)')];
    const index = tabs.indexOf(event.target);
    if (index < 0 || !['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const next = { Home: 0, End: tabs.length - 1, ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length }[event.key];
    tabs[next].click();
  });
  document.querySelectorAll('[data-stage]').forEach(button => button.onclick = () => { selectedPhase = Number(button.dataset.stage); renderDetail(order); });
  document.querySelector('#record-files').onchange = event => handleFiles(event.target.files);
}

function renderAssets(title) {
  rememberDraft();
  state.orders.filter(order => order.customer).forEach(order => upsertAsset({ category: '客户', name: order.customer, orderId: order.id, source: '客户信息' }));
  const isStaff = assetFilter === '员工角色';
  const searchLabel = isStaff ? '搜索职能或人名' : '搜索名称、货号或供应商';
  const isPurchase = ['面料', '辅料'].includes(assetFilter);
  app.innerHTML = `<h1 class="sr-only">${e(title)}</h1><div class="toolbar asset-toolbar${isStaff ? ' staff-toolbar' : ''}"><input class="search" id="asset-search" aria-label="${searchLabel}" placeholder="${searchLabel}">${isStaff ? '<span id="staff-toolbar-action"></span>' : ''}${isPurchase ? '<button type="button" class="primary" data-action="new-purchase">新建采购单</button>' : ''}</div>
    ${isPurchase ? '<div id="purchase-orders"></div>' : ''}
    ${isPurchase ? '<div id="purchase-results" class="purchase-results"></div>' : ''}<div id="asset-results"></div>`;
  const renderResults = isStaff ? renderStaffDirectory : renderAssetList;
  renderResults('');
  document.querySelector('#asset-search').oninput = event => renderResults(event.target.value);
}

function renderStaffDirectory(query = '') {
  const term = query.trim().toLowerCase();
  const directory = account ? Object.fromEntries(staffFunctionGroups.flatMap(({ title: group, positions }) => positions.map(position =>
    [position, { group, title: staffFunctionNames[position] || position }]))) : staffFunctions;
  if (account) {
    for (const position of account.members.flatMap(member => member.businessRoles)) {
      if (!Object.hasOwn(directory, position)) Object.defineProperty(directory, position, { value: { group: '自定义', title: position }, enumerable: true });
    }
  }
  const membersFor = position => account ? account.members.filter(member => member.businessRoles.includes(position))
    : staffByRole[position].map(name => ({ name, administrator: staffAdministrators().includes(name) }));
  const roles = Object.entries(directory).map(([position, entry]) => [position, entry, membersFor(position)])
    .filter(([position, entry, members]) => [entry.group, position, entry.title, entry.duty || '', ...members.map(member => member.name)]
      .some(value => value.toLowerCase().includes(term)));
  const canEdit = canManageStaff();
  const granted = new Set(quotationRoles());
  const canEditDirectory = canEdit && !account;
  app.querySelector('#staff-toolbar-action').innerHTML = canEditDirectory
    ? '<button type="button" class="small" data-action="manage-admins">设置管理员</button> <button type="button" class="small primary" data-action="add-staff">新增角色</button>' : '';
  const results = app.querySelector('#asset-results');
  results.innerHTML = roles.length
    ? `<div class="panel readonly-table-wrap staff-permissions-wrap"><table class="readonly-table staff-permissions" aria-label="角色权限">
      <thead><tr><th scope="col">角色</th><th scope="col">分组</th><th scope="col">员工</th><th scope="col">报价计算器</th>${canEditDirectory ? '<th scope="col">操作</th>' : ''}</tr></thead>
      <tbody>${roles.map(([position, { title, group }, members]) => `<tr>
        <th scope="row">${e(title)}</th>
        <td><span class="staff-group-label" data-staff-group="${e(group)}">${e(group)}</span></td><td>${members.map(({ name, administrator }) => `${e(name)}${administrator ? ' <span class="staff-group-label">管理员</span>' : ''}`).join('、') || '待分配'}</td>
        <td><input type="checkbox" data-quotation-role="${e(position)}" aria-label="${e(title)}：使用报价计算器" ${granted.has(position) ? 'checked' : ''} ${canEdit ? '' : 'disabled'}></td>
        ${canEditDirectory ? `<td><button type="button" class="link small" data-action="edit-staff" data-position="${e(position)}" aria-label="编辑${e(title)}角色">编辑</button></td>` : ''}
      </tr>`).join('')}</tbody>
    </table></div>` : '<div class="empty">没有匹配的角色或员工。</div>';
  results.onchange = async ({ target }) => {
    const position = target.dataset.quotationRole;
    if (!position || !Object.hasOwn(directory, position) || !canManageStaff()) return;
    if (account) {
      target.disabled = true;
      try {
        const response = await fetch('/api/workbench/access', {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ position, granted: target.checked })
        });
        if (response.status === 401) { location.replace('/signin.html'); return; }
        if (!response.ok) throw new Error();
        account.quoteRoles = (await response.json()).quoteRoles;
        render();
        showAlert('报价权限已保存', 'success');
      } catch {
        target.checked = quotationRoles().includes(position);
        showAlert('报价权限保存失败，请重试。', 'error');
      } finally { target.disabled = false; }
      return;
    }
    const roles = new Set(quotationRoles());
    if (target.checked) roles.add(position);
    else roles.delete(position);
    const nextState = { ...state, quotationRoles: [...roles] };
    if (!save(nextState)) { target.checked = quotationRoles().includes(position); return; }
    state = nextState;
    updateQuotationNavigation();
    showAlert('报价权限已保存', 'success');
  };
}

function editStaffAdministrators() {
  if (account || !canManageStaff()) return;
  const names = [...new Set(Object.values(staffByRole).flat())];
  openModal('设置管理员', `<div class="staff-edit-fields">${names.map(name => `<label>
    <input type="checkbox" name="administrator" value="${e(name)}" ${staffAdministrators().includes(name) ? 'checked' : ''}> ${e(name)}
  </label>`).join('')}</div>`, '保存', form => {
    if (!canManageStaff()) return;
    const administrators = form.getAll('administrator').filter(name => names.includes(name));
    if (!administrators.length) { showAlert('请至少保留一位管理员。'); return; }
    const nextState = { ...state, staffAdministrators: administrators };
    if (!save(nextState)) return;
    state = nextState;
    modal.close();
    render();
    showAlert('管理员设置已保存', 'success');
  }, '管理员负责分配报价权限。报价权限仍按业务角色配置。');
}

function saveStaffDirectory(nextFunctions, nextDirectory, message, clearSearch = false) {
  const employee = Object.values(nextDirectory).some(people => people.includes(state.employee)) ? state.employee : '';
  const administrators = staffAdministrators().filter(name => Object.values(nextDirectory).some(people => people.includes(name)));
  if (!administrators.length) { showAlert('请先指定另一位管理员，再移除此员工。'); return; }
  const nextState = { ...state, staffFunctions: nextFunctions, staffByRole: nextDirectory, employee,
    staffAdministrators: administrators,
    quotationRoles: quotationRoles().filter(position => Object.hasOwn(nextFunctions, position)) };
  if (!save(nextState)) return;
  state = nextState;
  staffFunctions = nextFunctions;
  staffByRole = nextDirectory;
  renderStaffPicker();
  updateQuotationNavigation();
  modal.close();
  const search = document.querySelector('#asset-search');
  if (clearSearch) search.value = '';
  renderStaffDirectory(search.value);
  showAlert(message, 'success');
}

function editStaff(position) {
  if (!canManageStaff() || account) return;
  const entry = position ? staffFunctions[position] : null;
  if (position && !entry) return;
  openModal(entry ? '编辑角色' : '新增角色', `<div class="staff-edit-fields">
    <label class="field">职位<input name="title" maxlength="40" required value="${e(entry?.title || '')}"></label>
    <label class="field">分组<select name="group" required>${staffFunctionGroups.map(({ title }) => `<option ${title === (entry?.group || '产前样组') ? 'selected' : ''}>${e(title)}</option>`).join('')}</select></label>
    <label class="field">职责<textarea name="duty" maxlength="500" rows="3" placeholder="填写这个职位负责的工作">${e(entry?.duty || '')}</textarea></label>
    <label class="field">员工<textarea name="names" maxlength="400" rows="2" placeholder="每行一位员工，可留空">${e((staffByRole[position] || []).join('\n'))}</textarea></label>
  </div>`, '保存', form => {
    const title = form.get('title').trim();
    if (!canManageStaff()) return;
    if (!title) {
      showAlert('请填写职位。');
      return;
    }
    const id = position || uid('staff');
    const duty = form.get('duty').trim();
    const names = [...new Set(form.get('names').split(/[\n、，,]/).map(name => staffDisplayName(name.trim())).filter(Boolean))];
    const group = form.get('group');
    if (!staffFunctionGroups.some(item => item.title === group)) return;
    saveStaffDirectory({ ...staffFunctions, [id]: { group, title, duty } },
      { ...staffByRole, [id]: names }, '员工角色已保存', !entry);
  });
  if (!entry) return;
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'link staff-delete-button';
  remove.textContent = '删除职能';
  remove.onclick = () => {
    modal.close();
    openModal('删除职能', `<p>确定删除「${e(entry.title)}」？该职能下的员工分配也会移除，历史单据保留原填写人。</p>`, '确认删除', () => {
      if (!canManageStaff()) return;
      const nextFunctions = { ...staffFunctions };
      const nextDirectory = { ...staffByRole };
      delete nextFunctions[position];
      delete nextDirectory[position];
      saveStaffDirectory(nextFunctions, nextDirectory, '职能已删除');
    });
  };
  modal.querySelector('.modal-actions').prepend(remove);
}
function purchaseQuantity(value) {
  return (value / 1000).toLocaleString('zh-CN', { maximumFractionDigits: 3 });
}

function purchaseBalances(line) {
  const totals = { received: 0, rejected: 0, issued: 0, returned: 0 };
  for (const movement of line.movements) {
    totals[movement.type] += movement.quantity;
    if (movement.type === 'received') totals.rejected += movement.rejected;
  }
  const accepted = totals.received - totals.rejected;
  return {
    ...totals, accepted,
    pending: line.quantity - accepted,
    available: accepted - totals.issued + totals.returned,
    inUse: totals.issued - totals.returned
  };
}

function purchaseStatus(purchase) {
  if (purchase.cancelledAt) return '已作废';
  const balances = purchase.lines.map(purchaseBalances);
  if (balances.every(balance => balance.pending === 0)) return '已收齐';
  return balances.some(balance => balance.received > 0) ? '部分收货' : '待收货';
}

function renderPurchaseOrders(query) {
  const target = document.querySelector('#purchase-orders');
  const term = query.trim().toLowerCase();
  const purchases = (state.purchases || []).filter(purchase => purchase.category === assetFilter
    && [purchase.id, purchase.projectName, purchase.supplier, ...purchase.lines.flatMap(line =>
      [line.name, line.code, line.spec])].join(' ').toLowerCase().includes(term));
  renderPagedList(target, purchases, 12, page => `<div class="panel panel-body readonly-table-wrap">
    <table class="readonly-table directory-table" aria-label="采购单">
      <thead><tr><th scope="col">采购单号</th><th scope="col">供应商</th><th scope="col">关联项目</th><th scope="col">明细</th><th scope="col">预计到货</th><th scope="col">状态</th></tr></thead>
      <tbody>${page.map(purchase => `<tr><td><button type="button" class="link" data-action="view-purchase" data-id="${e(purchase.id)}">${e(purchase.id)}</button></td><td>${e(purchase.supplier)}</td><td>${e(purchase.projectName || '—')}</td><td>${purchase.lines.length} 项</td><td>${e(dateLabel(purchase.due))}</td><td>${purchaseStatus(purchase)}</td></tr>`).join('')
      || '<tr><td colspan="6">暂无采购单</td></tr>'}</tbody>
    </table>
  </div>`);
}

function savePurchase(purchase) {
  const purchases = state.purchases || [];
  const exists = purchases.some(entry => entry.id === purchase.id);
  const assets = structuredClone(state.assets);
  if (!purchase.cancelledAt && !assets.some(asset => asset.category === '供应商' && assetNameKey(asset.name) === assetNameKey(purchase.supplier))) {
    upsertAsset({ category: '供应商', name: purchase.supplier }, assets);
  }
  const next = { ...state, purchases: exists
    ? purchases.map(entry => entry.id === purchase.id ? purchase : entry)
    : [purchase, ...purchases], assets };
  if (!save(next)) return false;
  state = next;
  const search = document.querySelector('#asset-search');
  if (search) renderAssetList(search.value);
  else if (currentOrder()) renderDetail(currentOrder());
  return true;
}

function editPurchase(purchase) {
  if (!requireEmployee()) return;
  const category = purchase?.category || assetFilter;
  const projects = state.orders;
  const projectOptions = projects.map(project => `<option value="${e(project.id)}"${purchase?.projectId === project.id ? ' selected' : ''}>${e(project.name)} · ${e(project.id)}</option>`).join('');
  const suppliers = [...new Set(state.assets.filter(asset => asset.category === '供应商').map(asset => asset.name))];
  openModal(purchase ? '编辑采购单' : '新建采购单', `<div class="form-grid">
    <label class="field">供应商<input name="supplier" list="purchase-supplier-list" required maxlength="100" value="${e(purchase?.supplier || '')}"></label>
    <datalist id="purchase-supplier-list">${suppliers.map(name => `<option value="${e(name)}"></option>`).join('')}</datalist>
    <label class="field">预计到货<input type="date" name="due" value="${e(purchase?.due || '')}"></label>
    <label class="field full">关联项目<select name="project"><option value="">不关联项目</option>${projectOptions}</select></label>
    </div><div class="spacer"></div><div id="purchase-lines"></div>
    <button type="button" id="add-purchase-line">添加明细</button>`, '保存采购单', form => {
    const supplier = form.get('supplier').trim();
    const projectId = form.get('project');
    const project = projects.find(entry => entry.id === projectId);
    const names = form.getAll('material');
    const codes = form.getAll('code');
    const specs = form.getAll('spec');
    const quantities = form.getAll('quantity');
    const units = form.getAll('unit');
    const prices = form.getAll('price');
    const lines = names.map((name, index) => {
      const line = { name: name.trim(), code: codes[index].trim(), spec: specs[index].trim(), unit: units[index].trim() };
      return {
        ...line, id: uid('line'),
        quantity: Math.round(Number(quantities[index]) * 1000),
        price: prices[index] === '' ? null : Number(prices[index]), movements: []
      };
    });
    if (!supplier || !lines.length || lines.some(line => !line.name || !line.unit || line.quantity <= 0)) {
      showAlert('请填写供应商，并补齐材料名称、数量和单位。');
      return;
    }
    const actor = recordActor(['采购负责人']);
    const next = {
      ...actor,
      ...purchase, id: purchase?.id || uid('PO').toUpperCase(), category, supplier,
      due: form.get('due'), projectId, projectName: project?.name || '', lines,
      createdAt: purchase?.createdAt || now(),
      ...(purchase ? { updatedAt: now(), updatedBy: actor } : {})
    };
    if (savePurchase(next)) {
      modal.close();
      viewPurchase(next);
    }
  });

  const form = modal.querySelector('form');
  const container = form.querySelector('#purchase-lines');
  function updateBOMChoices() {
    const bom = projects.find(project => project.id === form.elements.project.value)?.bom || [];
    for (const select of container.querySelectorAll('[data-bom-choice]')) {
      const items = bom.filter(item => item.category === category);
      select.innerHTML = '<option value="">从项目 BOM 带入材料</option>' + items.map((item, index) =>
        `<option value="${index}">${e([item.name, item.code, item.spec].filter(Boolean).join(' · '))}</option>`).join('');
      select.disabled = items.length === 0;
      workbenchComboboxes.get(select)?.sync();
      select.onchange = () => {
        if (select.value === '') return;
        const item = items[Number(select.value)];
        const row = select.closest('fieldset');
        for (const [field, value] of Object.entries({ material: item.name, code: item.code, spec: item.spec, unit: item.unit })) {
          row.querySelector(`[name="${field}"]`).value = value || '';
        }
        if (!form.elements.supplier.value && item.supplier) form.elements.supplier.value = item.supplier;
      };
    }
  }
  function addLine(line = {}) {
    container.insertAdjacentHTML('beforeend', `<fieldset class="purchase-line">
      <legend>采购明细</legend>
      <div class="form-grid">
        <select class="field full" data-bom-choice aria-label="从项目 BOM 带入材料"></select>
        <label class="field">材料名称<input name="material" required maxlength="100" value="${e(line.name || '')}"></label>
        <label class="field">货号<input name="code" maxlength="60" value="${e(line.code || '')}"></label>
        <label class="field full">颜色／规格<input name="spec" maxlength="120" value="${e(line.spec || '')}"></label>
        <label class="field">采购数量<input name="quantity" type="number" min="0.001" max="100000000" step="0.001" required value="${line.quantity ? line.quantity / 1000 : ''}"></label>
        <label class="field">单位<input name="unit" required maxlength="12" value="${e(line.unit || (category === '面料' ? '米' : '个'))}"></label>
        <label class="field">采购单价（元）<input name="price" type="number" min="0" max="100000000" step="0.01" value="${line.price ?? ''}"></label>
        <button type="button" data-remove-line>移除明细</button>
      </div>
    </fieldset>`);
    updateBOMChoices();
  }
  for (const line of purchase?.lines || [{}]) addLine(line);
  form.elements.project.onchange = updateBOMChoices;
  form.querySelector('#add-purchase-line').onclick = () => addLine();
  container.onclick = event => {
    if (event.target.closest('[data-remove-line]') && container.children.length > 1) event.target.closest('fieldset').remove();
  };
}

const purchaseMovementLabels = { received: '收货验货', issued: '领料', returned: '退料' };

function viewPurchase(purchase) {
  const editable = !purchase.cancelledAt && purchase.lines.every(line => !line.movements.length);
  const project = state.orders.find(entry => entry.id === purchase.projectId);
  const projectLabel = project ? `<a data-close href="#order/${e(encodeURIComponent(project.id))}">${e(project.name)}</a>` : e(purchase.projectName || '—');
  const amount = purchase.lines.every(line => line.price !== null)
    ? '¥' + money(purchase.lines.reduce((total, line) => total + Math.round(line.quantity * line.price / 10) / 100, 0)) : '待确认';
  openModal(purchase.id, `<p>供应商 ${e(purchase.supplier)} · ${purchaseStatus(purchase)}</p>
    <p>关联项目 ${projectLabel}　预计到货 ${e(dateLabel(purchase.due))}　采购金额 ${amount}</p>
    <div class="purchase-actions">
      ${purchase.cancelledAt ? '' : '<button type="button" id="purchase-png">下载采购单 PNG</button>'}
      ${editable ? '<button type="button" id="purchase-edit">编辑</button><button type="button" id="purchase-cancel">作废</button>' : ''}
    </div>
    ${purchase.lines.map(line => {
      const balance = purchaseBalances(line);
      const quantity = value => `${purchaseQuantity(value)} ${e(line.unit)}`;
      return `<section class="purchase-line">
        <h3>${e(line.name)}</h3><p>${e([line.code, line.spec].filter(Boolean).join(' · '))}</p>
        <p>订购 ${quantity(line.quantity)}　合格实收 ${quantity(balance.accepted)}　拒收 ${quantity(balance.rejected)}　供应商待交 ${quantity(balance.pending)}　可用库存 ${quantity(balance.available)}</p>
        ${purchase.cancelledAt ? '' : `<div class="purchase-actions">
          <button type="button" data-movement="received" data-line="${e(line.id)}"${balance.pending ? '' : ' disabled'}>登记收货</button>
          <button type="button" data-movement="issued" data-line="${e(line.id)}"${balance.available ? '' : ' disabled'}>登记领料</button>
          <button type="button" data-movement="returned" data-line="${e(line.id)}"${balance.inUse ? '' : ' disabled'}>登记退料</button>
        </div>`}
        ${line.movements.length ? `<ul>${line.movements.map(movement => `<li>${e(timeLabel(movement.at))} · ${e(actorLabel(movement))} · ${purchaseMovementLabels[movement.type]} ${quantity(movement.quantity)}${movement.rejected ? `（拒收 ${quantity(movement.rejected)}）` : ''}${movement.note ? ' · ' + e(movement.note) : ''}</li>`).join('')}</ul>` : ''}
      </section>`;
    }).join('')}`, '', null);

  const form = modal.querySelector('form');
  form.querySelector('#purchase-png')?.addEventListener('click', () => downloadPurchase(purchase));
  form.querySelector('#purchase-edit')?.addEventListener('click', () => { modal.close(); editPurchase(purchase); });
  form.querySelector('#purchase-cancel')?.addEventListener('click', () => {
    if (!requireEmployee()) return;
    modal.close();
    openModal('作废采购单', `<p>确认作废 ${e(purchase.id)}？</p>`, '确认作废', () => {
      if (savePurchase({ ...purchase, cancelledAt: now(), cancelledBy: recordActor(['采购负责人']) })) modal.close();
    });
  });
  form.querySelectorAll('[data-movement]').forEach(button => button.onclick = () => {
    if (!requireEmployee()) return;
    modal.close();
    recordPurchaseMovement(purchase, button.dataset.line, button.dataset.movement);
  });
}

function recordPurchaseMovement(purchase, lineId, type) {
  const line = purchase.lines.find(item => item.id === lineId);
  const balance = purchaseBalances(line);
  const isReceipt = type === 'received';
  const limit = isReceipt ? balance.pending : type === 'issued' ? balance.available : balance.inUse;
  openModal(purchaseMovementLabels[type], `<p>${e(line.name)} · ${isReceipt ? '供应商待交' : type === 'issued' ? '可用库存' : '可退数量'} ${purchaseQuantity(limit)} ${e(line.unit)}</p>
    <div class="form-grid">
      <label class="field">${isReceipt ? '本批到货' : '数量'}（${e(line.unit)}）<input name="quantity" type="number" min="0.001" max="${isReceipt ? 100000000 : limit / 1000}" step="0.001" required></label>
      ${isReceipt ? '<label class="field">其中拒收<input name="rejected" type="number" min="0" step="0.001" value="0" required></label>' : ''}
      <label class="field full">备注<textarea name="note" maxlength="500"></textarea></label>
    </div>`, '保存记录', form => {
    const quantity = Math.round(Number(form.get('quantity')) * 1000);
    const rejected = Math.round(Number(form.get('rejected')) * 1000);
    if (rejected > quantity || quantity - rejected > limit) {
      showAlert(rejected > quantity ? '拒收数量不能超过本批到货数量。' : '合格实收不能超过待交数量。');
      return;
    }
    const movement = {
      type, quantity, rejected, note: form.get('note').trim(), at: now(),
      ...recordActor(isReceipt ? ['仓库收货', '质检员'] : ['仓库发料'])
    };
    const next = { ...purchase, lines: purchase.lines.map(item => item.id === lineId
      ? { ...item, movements: [...item.movements, movement] } : item) };
    if (savePurchase(next)) {
      modal.close();
      viewPurchase(next);
    }
  });
}

async function downloadPurchase(purchase) {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const font = '25px sans-serif';
    const rows = [
      `采购单号  ${purchase.id}`, `供应商  ${purchase.supplier}`,
      `预计到货  ${dateLabel(purchase.due)}`, '',
      ...purchase.lines.flatMap((line, index) => [
        `${index + 1}. ${line.name}`,
        [line.code, line.spec, `${purchaseQuantity(line.quantity)} ${line.unit}`,
          line.price === null ? '' : `¥${money(line.price)} / ${line.unit}`].filter(Boolean).join('    '), ''
      ])
    ].flatMap(value => wrapQuotationText(context, value, font, 960));
    canvas.width = 1080;
    canvas.height = 150 + rows.length * 38;
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = '#223147';
    context.font = 'bold 40px sans-serif';
    context.fillText('奥拼服饰 · 采购单', 60, 75);
    context.font = font;
    rows.forEach((row, index) => context.fillText(row, 60, 130 + index * 38));
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('PNG unavailable');
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `采购单-${purchase.id}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    showAlert('采购单生成失败，请重试。', 'error');
  }
}

function renderAssetList(query) {
  if (document.querySelector('#purchase-orders')) renderPurchaseOrders(query);
  const assets = state.assets.filter(asset => asset.category === assetFilter && `${asset.name} ${asset.code} ${asset.spec} ${asset.supplier}`.toLowerCase().includes(query.toLowerCase()));
  const purchases = document.querySelector('#purchase-results');
  if (purchases) {
    const term = query.trim().toLowerCase();
    const rows = state.orders.flatMap(order => order.bom.flatMap(item => {
      const receipt = order.materialReceipts?.[item.id];
      if (!receipt || item.category !== assetFilter || !`${item.name} ${item.code} ${item.supplier} ${item.spec}`.toLowerCase().includes(term)) return [];
      return [{ order, item, receipt }];
    }));
    rows.sort((left, right) => new Date(right.receipt.at) - new Date(left.receipt.at));
    renderPagedList(purchases, rows, 12, page => page.length
      ? `<div class="panel panel-body readonly-table-wrap"><h2>项目到料记录</h2><table class="readonly-table directory-table" aria-label="${e(assetFilter)}采购到料记录">
        <thead><tr><th scope="col">项目</th><th scope="col">材料</th><th scope="col">供应商</th><th scope="col">需求</th><th scope="col">累计已到</th><th scope="col">填写人</th><th scope="col">更新时间</th></tr></thead>
        <tbody>${page.map(({ order, item, receipt }) => {
          const amount = value => receipt.needsReview ? '待复核' : value == null ? '待确认' : `${money(value)} ${e(item.unit)}`;
          return `<tr><td><a href="#order/${e(order.id)}">${e(order.name)}</a></td><td>${e(item.name)}</td><td>${e(item.supplier || '—')}</td><td>${amount(receipt.required)}</td><td>${amount(receipt.arrived)}</td><td>${e(actorLabel(receipt))}</td><td>${e(receipt.at ? timeLabel(receipt.at) : '—')}</td></tr>`;
        }).join('')}</tbody></table></div>`
      : '<div class="empty">暂无符合条件的采购到料记录。</div>');
  }
  renderPagedList(document.querySelector('#asset-results'), assets, 12, page => page.length ? `<div class="asset-grid">${page.map(asset => asset.category === '客户'
    ? `<a class="asset-card customer-card" href="#assets/customers/${e(asset.id)}"><h3>${e(asset.name)}</h3><div class="source"><span>${asset.quotationHistory?.length || 0} 份单品报价明细</span><span aria-hidden="true">›</span></div></a>`
    : `<button type="button" class="asset-card" data-action="asset" data-id="${e(asset.id)}"><h3>${e(asset.name)}</h3><p>${[asset.code, asset.spec, asset.supplier].filter(Boolean).map(e).join(' · ')}</p><div class="source"><span>${asset.orderIds.length} 个关联项目</span><span aria-hidden="true">›</span></div></button>`).join('')}</div>` : purchases ? '' : '<div class="empty asset-empty">当前分类暂无资料。</div>');
}

function renderCustomerHistory(customer, tab) {
  rememberDraft();
  if (!customer) {
    location.hash = 'assets/customers';
    return;
  }
  const { id } = customer;
  const orders = state.orders.filter(order => assetNameKey(order.customer) === assetNameKey(customer.name));
  const quotes = [...(customer.quotationHistory || [])].sort((a, b) => new Date(b.savedAt) - new Date(a.savedAt));
  const production = orders.filter(order => order.kind === 'production').sort((a, b) => new Date(b.created) - new Date(a.created));
  const samples = orders.filter(order => order.kind === 'sample');
  const tabs = {
    ...(canUseQuotationCalculator() ? { quotes: '单品报价明细', batches: '汇总报价单' } : {}),
    samples: '产前样',
    garments: '样衣',
    orders: '大货订单'
  };
  const activeTab = Object.hasOwn(tabs, tab) ? tab : canUseQuotationCalculator() ? 'quotes' : 'samples';
  const orderRow = (order, detail, suffix = '') => `<a class="task-row customer-history-row" href="#order/${e(order.id)}${suffix}"><span><strong>${e(order.name)}</strong><small>${e(detail)}</small></span><span class="arrow" aria-hidden="true">›</span></a>`;
  let rows;
  if (activeTab === 'quotes') {
    rows = quotes.map(quote => `<div class="quote-history-select">${clientQuotation(quote, quote).ready ? `<input type="checkbox" value="${e(quote.id)}" aria-label="选择 ${e(quote.style)}${quote.quoteNumber ? ' ' + e(quote.quoteNumber) : ''}">` : '<span></span>'}
      <button type="button" class="task-row customer-history-row" data-action="history-quote" data-customer="${e(id)}" data-id="${e(quote.id)}"><span><strong>${e(quote.style)}</strong><small>${[quote.quoteNumber, quote.styleNumber, timeLabel(quote.savedAt), money(quote.quantity) + ' 件', quote.employee && actorLabel(quote)].filter(Boolean).map(e).join(' · ')}</small></span><b>¥${quoteMoney.format(quote.grandTotal)} <span class="arrow" aria-hidden="true">›</span></b></button></div>`);
  } else if (activeTab === 'batches') {
    rows = [...(customer.batchQuotationHistory || [])].reverse().map(batch => `<button type="button" class="task-row customer-history-row" data-action="history-batch" data-customer="${e(id)}" data-id="${e(batch.id)}"><span><strong>${e(batch.quoteNumber)}</strong><small>${batch.quoteIds.length} 款 · ${e(timeLabel(batch.savedAt))}</small></span><b>¥${quoteMoney.format(batchQuotationTotals(customer, batch).amount)}</b></button>`);
  } else if (activeTab === 'samples') {
    rows = samples.map(sample => orderRow(sample, `${sample.id} · ${statusOf(sample)}`));
  } else if (activeTab === 'garments') {
    rows = samples.filter(isMadeSample).map(sample => orderRow(sample,
      `${trackingStatus(sample)} · ${sample.tracking?.location || '存放位置待登记'}`, '/confirmation'));
  } else {
    rows = production.map(order => orderRow(order, `${order.id} · ${money(order.quantity)} 件 · ${statusOf(order)}`));
  }
  app.innerHTML = `<section class="customer-history">
    <h1>${e(customer.name)}</h1>
    <nav class="customer-tabs" aria-label="客户资料">${Object.entries(tabs).map(([key, label]) =>
      `<a href="#assets/customers/${e(id)}/${key}"${key === activeTab ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
    <section class="panel" aria-label="${tabs[activeTab]}">
      ${activeTab === 'quotes' && quotes.length ? `<div class="panel-heading quote-history-toolbar"><button type="button" class="small primary" id="combine-quotes" disabled>生成汇总报价单</button></div>` : ''}
      <div class="panel-body" id="customer-history-results"></div>
    </section>
  </section>`;
  const results = document.querySelector('#customer-history-results');
  const selected = new Set();
  const combine = app.querySelector('#combine-quotes');
  renderPagedList(results, rows, 10, page => page.length ? `<div>${page.join('')}</div>` : `<p class="muted">暂无${tabs[activeTab]}。</p>`, () => {
    results.querySelectorAll('input[type="checkbox"]').forEach(input => { input.checked = selected.has(input.value); });
  });
  if (combine) {
    results.onchange = ({ target }) => {
      if (!target.matches('input[type="checkbox"]')) return;
      if (target.checked) selected.add(target.value);
      else selected.delete(target.value);
      combine.disabled = selected.size < 2;
      combine.textContent = selected.size ? `生成汇总报价单（已选 ${selected.size} 款）` : '生成汇总报价单';
    };
    combine.onclick = () => createBatchQuotation(customer, [...selected], combine);
  }
}

function quotationActionIcon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24"><use href="icons/sprite.svg?v=quote-toolbar#${name}"/></svg>`;
}

function quotationCard({ customer, quote, batch }) {
  const { id, quoteNumber } = batch || quote;
  const title = batch ? quoteNumber : quote.style;
  const type = batch ? 'batch' : 'single';
  const action = batch ? 'history-batch' : 'history-quote';
  const selectable = quote && clientQuotation(quote, quote).ready;
  const target = `data-quote-type="${type}" data-customer="${e(customer.id)}" data-id="${e(id)}"`;
  return `<article class="quote-card">
    <button type="button" class="quote-card-open" data-action="${action}" ${target} aria-label="查看 ${e(title)}">
      <img class="quote-card-sheet" alt="" decoding="async" hidden>
      <span class="quote-card-preview-status" aria-hidden="true">生成预览中</span>
    </button>
    <div class="quote-card-actions">
      ${selectable ? `<input type="checkbox" value="${e(JSON.stringify([customer.id, id]))}" aria-label="选择 ${e([customer.name, title, quoteNumber].filter(Boolean).join(' '))}">` : ''}
      <span class="quote-card-caption"><strong>${e(title)}</strong><small>${e(customer.name)}</small></span>
      <button type="button" class="quote-action-icon" data-action="edit-quotation-record" ${target} aria-label="编辑 ${e(title)}" title="编辑">${quotationActionIcon('edit')}</button>
      <button type="button" class="quote-action-icon quote-action-delete" data-action="delete-quotation-record" ${target} aria-label="删除 ${e(title)}" title="删除">${quotationActionIcon('trash')}</button>
    </div>
  </article>`;
}

async function renderQuotationThumbnail(button, { customer, quote, batch }) {
  try {
    const totals = batch && batchQuotationTotals(customer, batch);
    if (batch && totals.quotes.length !== batch.quoteIds.length) throw new Error('Incomplete quotation');
    const sheet = batch ? await drawBatchQuotation(customer, batch, totals) : await drawClientQuotation(quote, quote);
    if (!button.isConnected) return;
    const thumb = document.createElement('canvas');
    const scale = Math.min(600 / sheet.width, 750 / sheet.height);
    thumb.width = Math.max(1, Math.round(sheet.width * scale));
    thumb.height = Math.max(1, Math.round(sheet.height * scale));
    thumb.getContext('2d').drawImage(sheet, 0, 0, thumb.width, thumb.height);
    const image = button.querySelector('.quote-card-sheet');
    image.src = thumb.toDataURL('image/png');
    await image.decode();
    if (!button.isConnected) return;
    image.hidden = false;
    button.querySelector('.quote-card-preview-status').remove();
  } catch {
    if (button.isConnected) button.querySelector('.quote-card-preview-status').textContent = '预览不可用，点此查看';
  }
}

function renderQuotationManagement(tab = 'singles') {
  if (!canUseQuotationCalculator()) { renderQuotationAccess('报价单'); return; }
  const activeTab = tab === 'batches' ? 'batches' : 'singles';
  const customers = state.assets.filter(asset => asset.category === '客户');
  const quotes = customers.flatMap(customer => (customer.quotationHistory || []).map(quote => ({ customer, quote })))
    .sort((a, b) => new Date(b.quote.savedAt) - new Date(a.quote.savedAt));
  const batches = customers.flatMap(customer => (customer.batchQuotationHistory || []).map(batch => ({ customer, batch })))
    .sort((a, b) => new Date(b.batch.savedAt) - new Date(a.batch.savedAt));
  const rows = activeTab === 'singles' ? quotes : batches;
  app.innerHTML = `<section class="customer-history">
    <h1 class="sr-only">报价单</h1>
    <nav class="customer-tabs" aria-label="报价单类型"><a href="#quotation-management/singles"${activeTab === 'singles' ? ' aria-current="page"' : ''}>单品报价明细</a><a href="#quotation-management/batches"${activeTab === 'batches' ? ' aria-current="page"' : ''}>汇总报价单</a></nav>
    <section class="panel" aria-label="${activeTab === 'singles' ? '单品报价明细' : '汇总报价单'}">
      ${activeTab === 'singles' && quotes.length ? '<div class="panel-heading quote-history-toolbar"><button type="button" class="small primary" id="combine-quotes" disabled>生成汇总报价单</button></div>' : ''}
      <div class="panel-body" id="quotation-management-results"></div>
    </section>
  </section>`;
  const results = app.querySelector('#quotation-management-results');
  const selected = new Map();
  const combine = app.querySelector('#combine-quotes');
  renderPagedList(results, rows, 10, page => page.length ? `<div class="quote-card-grid">${page.map(quotationCard).join('')}</div>` : `<p class="muted">暂无${activeTab === 'singles' ? '单品报价明细' : '汇总报价单'}。</p>`, page => {
    results.querySelectorAll('input[type="checkbox"]').forEach(input => { input.checked = selected.has(input.value); });
    results.querySelectorAll('.quote-card-open').forEach((button, index) => renderQuotationThumbnail(button, page[index]));
  });
  if (!combine) return;
  results.onchange = ({ target }) => {
    if (!target.matches('input[type="checkbox"]')) return;
    const [customerId, quoteId] = JSON.parse(target.value);
    if (target.checked) selected.set(target.value, { customerId, quoteId });
    else selected.delete(target.value);
    const customerIds = new Set([...selected.values()].map(item => item.customerId));
    combine.disabled = selected.size < 2 || customerIds.size !== 1;
    combine.textContent = selected.size > 1 && customerIds.size !== 1
      ? '请选择同一客户的报价'
      : selected.size ? `生成汇总报价单（已选 ${selected.size} 款）` : '生成汇总报价单';
  };
  combine.onclick = () => {
    const entries = [...selected.values()];
    const customer = customers.find(asset => asset.id === entries[0]?.customerId);
    if (customer) createBatchQuotation(customer, entries.map(entry => entry.quoteId), combine, 'quotation-management/batches');
  };
}

function openQuotationDraft(customer, quote, editing) {
  if (!requireQuotationPermission()) return;
  const draft = migrateQuotationDraft({
    ...structuredClone(quote),
    id: uid('draft'),
    customer: customer.name,
    styleNumberCustomer: assetNameKey(customer.name),
    styleReservationId: quote.styleReservationId || quote.id
  });
  if (editing) {
    draft.editQuoteId = quote.id;
    draft.quoteOwner ||= quote.employee;
  } else {
    delete draft.quoteNumber;
    delete draft.quoteOwner;
  }
  modal.close();
  replaceQuotationDraft(draft);
}

function batchQuotationTotals(customer, batch) {
  const quotes = batch.quoteIds.map(id => customer.quotationHistory?.find(quote => quote.id === id)).filter(Boolean);
  return {
    quotes,
    quantity: quotes.reduce((sum, quote) => sum + quote.quantity, 0),
    amount: quotes.reduce((sum, quote) => sum + Math.round(quote.grandTotal * 100), 0) / 100
  };
}

function validBatchSelection(customer, quoteIds) {
  if (quoteIds.length < 2 || new Set(quoteIds).size !== quoteIds.length) {
    showAlert('请选择至少两份单品报价明细。');
    return false;
  }
  const { quotes } = batchQuotationTotals(customer, { quoteIds });
  if (quotes.length !== quoteIds.length || !quotes.every(quote => clientQuotation(quote, quote).ready)) {
    showAlert('请勾选已完成的单品报价明细。');
    return false;
  }
  const styles = quotes.map(quote => quote.styleNumber || assetNameKey(quote.style));
  if (new Set(styles).size !== styles.length) {
    showAlert('同一款式请选择一份单品报价明细。');
    return false;
  }
  return true;
}

async function createBatchQuotation(customer, quoteIds, button, destination = `assets/customers/${customer.id}/batches`) {
  if (!requireQuotationPermission() || !validBatchSelection(customer, quoteIds)) return;
  button.disabled = true;
  try {
    const id = uid('batch-quote');
    const quoteNumber = await withNumberLock(() => reserveQuotationNumber('BQ', id));
    const currentCustomer = state.assets.find(asset => asset.id === customer.id);
    if (!currentCustomer || !quoteIds.every(id => currentCustomer.quotationHistory?.some(quote => quote.id === id))) {
      showAlert('单品报价明细已变更，请重新选择。');
      return;
    }
    const batch = { id, quoteNumber, quoteIds, savedAt: now(), ...recordActor(quotationRoles()) };
    const assets = state.assets.map(asset => asset.id === customer.id
      ? { ...asset, batchQuotationHistory: [...(asset.batchQuotationHistory || []), batch] }
      : asset);
    const nextState = { ...state, assets };
    if (!save(nextState)) {
      showAlert('浏览器存储空间不足，汇总报价单尚未保存。', 'error');
      return;
    }
    state = nextState;
    location.hash = destination;
    showAlert('汇总报价单已生成', 'success');
  } catch (_) {
    showAlert('汇总报价单生成失败，请重试。', 'error');
  } finally {
    button.disabled = false;
  }
}

function editBatchQuotation(customer, batch) {
  const options = (customer.quotationHistory || []).filter(quote => clientQuotation(quote, quote).ready);
  openModal('编辑汇总报价单', `<div class="staff-edit-fields">${options.length ? options.map(quote => `<label>
    <input type="checkbox" name="quoteId" value="${e(quote.id)}" ${batch.quoteIds.includes(quote.id) ? 'checked' : ''}>
    ${e(quote.style)} · ${e(quote.quoteNumber || quote.styleNumber || '')} · ¥${quoteMoney.format(quote.grandTotal)}
  </label>`).join('') : '<p>暂无可加入的单品报价明细。</p>'}</div>`, '保存', form => {
    if (!requireQuotationPermission()) return;
    const current = state.assets.find(asset => asset.id === customer.id);
    if (!current?.batchQuotationHistory?.some(record => record.id === batch.id)) return;
    const selected = new Set(form.getAll('quoteId'));
    const quoteIds = [...batch.quoteIds.filter(id => selected.delete(id)), ...selected];
    if (!validBatchSelection(current, quoteIds)) return;
    const assets = state.assets.map(asset => asset === current ? {
      ...asset, batchQuotationHistory: asset.batchQuotationHistory.map(record => record.id === batch.id
        ? { ...record, quoteIds, updatedAt: now() } : record)
    } : asset);
    const nextState = { ...state, assets };
    if (!save(nextState)) return;
    state = nextState;
    modal.close();
    render();
    showAlert('汇总报价单已更新', 'success');
  }, '选择同一客户的单品报价明细，保存后按单品的最新数据汇总。');
}

function deleteQuotationRecord(customer, record, type) {
  const batch = type === 'batch';
  const historyKey = batch ? 'batchQuotationHistory' : 'quotationHistory';
  const label = batch ? '汇总报价单' : '单品报价明细';
  const canDelete = current => {
    const references = (current.batchQuotationHistory || []).filter(item => item.quoteIds.includes(record.id));
    if (batch || !references.length) return true;
    showAlert(`该单品仍被 ${references.map(item => item.quoteNumber).join('、')} 引用。请先编辑或删除对应的汇总报价单。`);
    return false;
  };
  if (!canDelete(customer)) return;
  openModal(`删除${label}`, `<p>确定删除「${e(record.quoteNumber || record.style)}」？${batch ? '所含单品报价明细仍会保留。' : '删除后可通过新建报价录入。'}</p>`, '确认删除', () => {
    if (!requireQuotationPermission()) return;
    const current = state.assets.find(asset => asset.id === customer.id);
    if (!current?.[historyKey]?.some(item => item.id === record.id) || !canDelete(current)) return;
    const assets = state.assets.map(asset => asset === current
      ? { ...asset, [historyKey]: asset[historyKey].filter(item => item.id !== record.id) } : asset);
    const nextState = { ...state, assets };
    if (!batch) {
      const detachDeletedQuote = draft => {
        if (draft?.editQuoteId !== record.id) return draft;
        const { editQuoteId, archivedCustomerId, quoteNumber, pendingQuoteId, quoteOwner, ...fields } = draft;
        return fields;
      };
      nextState.quotationDraft = detachDeletedQuote(quotationDraft);
      nextState.savedQuotationDraft = detachDeletedQuote(state.savedQuotationDraft);
    }
    if (!save(nextState)) return;
    state = nextState;
    quotationDraft = state.quotationDraft ?? quotationDraft;
    modal.close();
    render();
    showAlert(`${label}已删除`, 'success');
  });
}

function showBatchQuotation(customer, batch) {
  const { quotes, quantity, amount } = batchQuotationTotals(customer, batch);
  const ready = quotes.length === batch.quoteIds.length;
  const rows = quotes.map(quote => `<tr><th scope="row">${e(quote.style)}<small>${e(batchQuotationItemNumber(quote))}</small></th>
    <td>${money(quote.quantity)}</td><td>¥${quoteMoney.format(quote.unitPrice)}</td><td>¥${quoteMoney.format(quote.grandTotal)}</td></tr>`).join('');
  const details = quotes.map(quote => clientQuotationSheet(quote, clientQuotation(quote, quote))).join('');
  openModal('汇总报价单', `${ready ? '' : alertMarkup('部分单品报价明细找不到，请核对原报价。')}
    <div class="batch-quote-pages">
      <article class="quote-client-sheet batch-quote-sheet">
        <header><span>奥拼服饰 × ${e(customer.name)}</span><div class="quote-sheet-title"><h3>汇总报价单</h3><small>${e(batch.quoteNumber)}</small></div></header>
        <div class="readonly-table-wrap"><table class="readonly-table" aria-label="汇总报价单"><thead><tr><th>款式</th><th>件数</th><th>单价</th><th>金额</th></tr></thead>
        <tbody>${rows}</tbody><tfoot><tr><th scope="row">合计</th><td>${money(quantity)}</td><td></td><td>${ready ? '¥' + quoteMoney.format(amount) : '待核对'}</td></tr></tfoot></table></div>
      </article>
      ${details}
    </div>`, '', null, '', {
    tools: `
      <button type="button" class="quote-action-icon" id="edit-batch-quote" aria-label="编辑汇总报价单" title="编辑汇总报价单">${quotationActionIcon('edit')}</button>
      <button type="button" class="quote-action-icon quote-action-delete" id="delete-batch-quote" aria-label="删除汇总报价单" title="删除汇总报价单">${quotationActionIcon('trash')}</button>`,
    download: `<button type="button" class="quote-action-icon quote-action-download" id="download-batch-quote" aria-label="下载汇总报价单 PNG" title="下载汇总报价单 PNG" ${ready ? '' : 'disabled'}>${quotationActionIcon('download')}</button>`
  });
  modal.querySelector('#edit-batch-quote').onclick = () => editBatchQuotation(customer, batch);
  modal.querySelector('#delete-batch-quote').onclick = () => deleteQuotationRecord(customer, batch, 'batch');
  modal.querySelector('#download-batch-quote').onclick = () => downloadBatchQuotation(customer, batch);
}

function batchQuotationItemNumber(quote) {
  return [quote.styleNumber, quote.quoteNumber].filter(Boolean).join(' · ');
}

function downloadBatchQuotation(customer, batch) {
  const totals = batchQuotationTotals(customer, batch);
  if (totals.quotes.length !== batch.quoteIds.length) return;
  return saveQuotationImage(drawBatchQuotation(customer, batch, totals), `汇总报价单-${batch.quoteNumber}.png`);
}

async function drawBatchQuotation(customer, batch, { quotes, quantity, amount }) {
  const sheets = await Promise.all(quotes.map(quote => drawClientQuotation(quote, quote)));
  const inset = 32;
  const canvas = document.createElement('canvas');
  canvas.width = 1120;
  const pageWidth = canvas.width - inset * 2;
  const pages = sheets.map(sheet => ({ sheet, height: Math.round(sheet.height * pageWidth / sheet.width) }));
  const summaryTop = inset;
  const tableTop = summaryTop + 156;
  const rowHeight = 72;
  const totalY = tableTop + quotes.length * rowHeight;
  const summaryHeight = totalY + 110 - summaryTop;
  const detailsTop = summaryTop + summaryHeight + inset;
  canvas.height = pages.reduce((bottom, page) => bottom + page.height + inset, detailsTop);
  const ctx = canvas.getContext('2d');
  const fill = (color, x, y, width, height) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, width, height);
  };
  const write = (text, x, y, { font = '24px sans-serif', right = false, maxWidth = 500, color = '#253140' } = {}) => {
    ctx.font = font;
    ctx.fillStyle = color;
    ctx.textAlign = right ? 'right' : 'left';
    ctx.fillText(text, x, y, maxWidth);
  };
  fill('#edf0f4', 0, 0, canvas.width, canvas.height);
  fill('#eef5ff', inset, summaryTop, pageWidth, summaryHeight);
  const left = inset * 2;
  const right = canvas.width - left;
  const rule = y => fill('#dce2e8', left, y, right - left, 1);
  write('奥拼服饰 × ' + customer.name, left, summaryTop + 64, { font: '28px sans-serif', maxWidth: 640 });
  write('汇总报价单', right, summaryTop + 64, { font: 'bold 28px sans-serif', right: true, color: '#285386' });
  write(batch.quoteNumber, right, summaryTop + 96, { font: '20px sans-serif', right: true });
  rule(summaryTop + 112);
  write('款式', left, tableTop - 12);
  write('件数', 676, tableTop - 12, { right: true });
  write('单价', 838, tableTop - 12, { right: true });
  write('金额', right, tableTop - 12, { right: true });
  quotes.forEach((quote, index) => {
    const y = tableTop + index * rowHeight;
    const number = batchQuotationItemNumber(quote);
    rule(y);
    write(quote.style, left, y + (number ? 30 : 44), { font: '600 24px sans-serif', maxWidth: 476 });
    if (number) write(number, left, y + 54, { font: '19px sans-serif', maxWidth: 476, color: '#596572' });
    write(money(quote.quantity), 676, y + 44, { right: true, maxWidth: 120 });
    write('¥' + quoteMoney.format(quote.unitPrice), 838, y + 44, { right: true, maxWidth: 145 });
    write('¥' + quoteMoney.format(quote.grandTotal), right, y + 44, { right: true, maxWidth: 200 });
  });
  fill('#dce9fa', left, totalY, right - left, 62);
  write('合计 · ' + money(quantity) + ' 件', left + 12, totalY + 40);
  write('¥' + quoteMoney.format(amount), right - 12, totalY + 40, { font: 'bold 28px sans-serif', right: true, color: '#285386' });
  let top = detailsTop;
  for (const { sheet, height } of pages) {
    ctx.drawImage(sheet, inset, top, pageWidth, height);
    top += height + inset;
  }
  return canvas;
}

function newSample() {
  openModal('新建产前样', `<div class="form-grid"><label class="field">客户<input name="customer" required maxlength="100" placeholder="客户名称"></label><label class="field">产前样名称<input name="name" required maxlength="100" placeholder="例如 秋冬训练外套"></label><label class="field">打样交期（选填）<input name="due" type="date"></label><label class="field">预计生产数量（选填）<input name="quantity" type="number" min="1" max="100000000" step="1" placeholder="用于报价参考"></label><label class="field full">来样情况（选填）<textarea name="note" maxlength="10000" placeholder="粘贴客户要求，或记录来样情况"></textarea></label></div>`, '建立产前样项目', form => {
    const sample = {
      id: uid('SY').toUpperCase(), kind: 'sample', customer: form.get('customer').trim(), name: form.get('name').trim(),
      quantity: Number(form.get('quantity')) || 0, due: form.get('due'), quote: 0, received: 0, tasks: {},
      process: '', pattern: '', checks: [], records: [], bom: [], candidates: [], events: [], created: now(), factory: ''
    };
    if (!sample.customer || !sample.name) { showAlert('请填写客户和样衣名称。'); return; }
    const note = form.get('note').trim();
    if (note) sample.records.push({ id: uid('record'), type: '客户来样', text: note, ...recordActor(), at: now(), files: [] });
    log(sample, '建立样衣项目，等待报价确认');
    state.orders.unshift(sample);
    const saved = save(); modal.close(); selectedPhase = null; location.hash = `order/${sample.id}`;
    if (saved) showAlert('产前样项目已建立', 'success');
    else showAlert('浏览器存储空间不足，本次修改仅保留在当前页面。', 'error');
  });
}

function deleteSample(sample) {
  if (sample?.kind !== 'sample') return;
  const linkedCount = state.orders.filter(order => order.kind === 'production' && order.sampleId === sample.id).length;
  openModal('删除产前样', `<p>确定删除「${e(sample.name)}」？项目资料及关联的实物样衣登记也会删除。</p>
    ${linkedCount ? `<p class="modal-note">关联的 ${linkedCount} 笔大货订单可通过各自的生产资料查看所采用的版本。</p>` : ''}`, '确认删除', () => {
    const previous = state;
    state = {
      ...state,
      orders: state.orders.filter(order => order.id !== sample.id),
      assets: state.assets.map(asset => asset.orderIds.includes(sample.id) ? {
        ...asset,
        orderIds: asset.orderIds.filter(id => id !== sample.id),
        sources: asset.sources.filter(source => source.orderId !== sample.id)
      } : asset).filter(asset => asset.category === '客户' || asset.orderIds.length > 0)
    };
    if (!save()) { state = previous; showAlert('删除未保存，请检查浏览器存储。', 'error'); return; }
    recordDrafts.delete(sample.id);
    modal.close();
    render();
    showAlert('产前样已删除', 'success');
  });
}

function arrangeProduction(sample) {
  if (sample.paused) { showAlert('请先恢复产前样项目。'); return; }
  if (!canArrangeProduction(sample)) {
    showAlert('请先完成样衣确认及最终生产资料归档。');
    return;
  }
  openModal('安排生产', `<div class="source-note">${e(sample.customer)} · ${e(sample.name)}\n采用确认版本 V${e(sample.snapshot.version || 1)}</div><div class="form-grid"><label class="field">生产数量（件）<input name="quantity" type="number" min="1" max="100000000" step="1" required value="${sample.quantity || ''}"></label><label class="field">生产交期<input name="due" type="date" required></label><label class="field">成交单价（元 / 件）<input name="quote" type="number" min="0.01" step="0.01" required value="${sample.quote || ''}"></label><label class="field full">颜色、尺码与本次要求（选填）<textarea name="note" maxlength="10000"></textarea></label></div>`, '生成生产订单', form => {
    if (!canArrangeProduction(sample)) { showAlert('样衣资料有更新，请重新确认后安排生产。'); return; }
    const snapshot = structuredClone(sample.snapshot);
    const order = {
      id: uid('SC').toUpperCase(), kind: 'production', sampleId: sample.id, sampleVersion: snapshot.version || 1,
      customer: sample.customer, name: sample.name, quantity: Number(form.get('quantity')), due: form.get('due'),
      quote: Number(form.get('quote')), received: 0,
      tasks: Object.fromEntries(TASKS.filter(task => task.phase < 2).map(task => [task.key, true])),
      process: snapshot.process, processFiles: structuredClone(snapshot.processFiles || []), pattern: snapshot.pattern, patternFiles: snapshot.patternFiles || [], bomFiles: snapshot.bomFiles || [], checks: [...snapshot.checks], bom: structuredClone(snapshot.bom),
      snapshot, records: [], candidates: [], events: [], created: now(), factory: ''
    };
    const note = form.get('note').trim();
    order.records.push({ id: uid('record'), type: '生产资料', text: `采用样衣 ${sample.id} 的确认版本 V${order.sampleVersion}${note ? '\n' + note : ''}`, ...recordActor(), at: now(), files: [] });
    state.assets.filter(asset => {
      if (asset.category === '客户') return asset.name === sample.customer;
      if (asset.category === '供应商') return snapshot.bom.some(item => item.supplier === asset.name);
      if (asset.category === '款式') return asset.code === sample.id && asset.spec === `${sample.customer} · 确认版本 V${order.sampleVersion}`;
      return snapshot.bom.some(item => item.category === asset.category && item.code === asset.code && item.name === asset.name && item.spec === asset.spec && item.supplier === asset.supplier);
    }).forEach(asset => {
      asset.orderIds.push(order.id);
      asset.sources.push({ orderId: order.id, recordId: null, label: `采用样衣 ${sample.id} · V${order.sampleVersion}`, at: now() });
    });
    log(order, `由样衣 ${sample.id} 安排生产，进入大货准备`);
    log(sample, `生成生产订单 ${order.id} · ${money(order.quantity)} 件`);
    state.orders.unshift(order);
    const saved = save(); modal.close(); selectedPhase = null; location.hash = `order/${order.id}`;
    if (saved) showAlert('生产订单已生成', 'success');
    else showAlert('浏览器存储空间不足，本次修改仅保留在当前页面。', 'error');
  });
}

async function handleFiles(files) {
  if (fileLoading) return;
  const incoming = Array.from(files).slice(0, 6);
  if (incoming.length + draftFiles.length > 6) { showAlert('每条记录最多添加 6 个文件。'); return; }
  fileLoading = true;
  try {
    for (const file of incoming) {
      const storedBytes = JSON.stringify(state).length + JSON.stringify(draftFiles).length;
      const canPreview = /^image\/(png|jpeg|webp|gif)$/.test(file.type) && file.size <= 600000 && storedBytes + file.size * 1.5 < 2800000;
      const entry = { id: uid('file'), name: file.name, size: file.size, metadataOnly: !canPreview };
      if (canPreview) entry.data = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = reject; reader.readAsDataURL(file); });
      draftFiles.push(entry);
    }
    const summary = document.querySelector('#file-summary');
    if (summary) summary.textContent = draftFiles.map(file => file.name + (file.metadataOnly ? '（仅记录文件名）' : '')).join('、');
  } catch (_) { showAlert('文件读取失败，请重新选择。', 'error'); }
  finally { fileLoading = false; }
}

function extractCandidate(text, recordId) {
  const category = /拉链|纽扣|织带|辅料|松紧带|胸标|绳/.test(text) ? '辅料' : '面料';
  const code = text.match(/(?:货号|编号)\s*[:：]?\s*([A-Za-z0-9_-]+)/)?.[1] || '';
  const supplier = text.match(/(?:供应商|供货商)\s*[:：]?\s*([^\n，,；;]+)/)?.[1]?.trim() || '';
  const name = text.match(/(?:名称|品名|面料名称|辅料名称)\s*[:：]\s*([^\n，,；;]+)/)?.[1]?.trim() || '';
  const spec = text.match(/(?:规格)\s*[:：]\s*([^\n；;]+)/)?.[1]?.trim() || '';
  const amount = text.match(/(?:用量|单件用量)\s*[:：]?\s*(\d+(?:\.\d+)?)/)?.[1] || '';
  return { id: uid('candidate'), category, name, code, supplier, spec, amount, unit: category === '辅料' ? '个' : '米', recordId, confirmed: false };
}
function saveRecord(order) {
  if (fileLoading) { showAlert('文件读取中，请稍后保存。'); return; }
  const text = document.querySelector('#record-text').value.trim();
  const type = document.querySelector('#record-type').value;
  if (!text && !draftFiles.length) { showAlert('请先补充文字或选择文件。'); return; }
  const record = { id: uid('record'), text, type, ...recordActor(), files: [...draftFiles], at: now() };
  order.records.push(record);
  if (order.kind === 'sample' && (type === '面辅料资料' || /供应商|货号|面料名称|辅料名称/.test(text))) order.candidates.push(extractCandidate(text, record.id));
  log(order, `补充了${type}${order.candidates.some(candidate => candidate.recordId === record.id) ? '，材料信息待核对' : ''}`);
  document.querySelector('#record-text').value = '';
  draftFiles = [];
  const saved = save(); renderDetail(order);
  if (saved) showAlert(`已保存到${subjectOf(order)}` + (order.candidates.some(candidate => candidate.recordId === record.id) ? '，请核对材料信息' : ''), 'success');
}
function adoptCandidate(order, candidate) {
  if (order.kind !== 'sample' || !candidate || !requireTaskPrerequisites(order, 'bom')) return;
  openModal('核对材料并加入样衣', `<div class="source-note">${e(order.records.find(record => record.id === candidate.recordId)?.text || '来源为样衣附件。本原型根据文字模拟提取，请补充附件中的内容。')}</div><div class="form-grid"><label class="field">分类<select name="category"><option ${candidate.category === '面料' ? 'selected' : ''}>面料</option><option ${candidate.category === '辅料' ? 'selected' : ''}>辅料</option></select></label><label class="field">材料名称<input name="name" required maxlength="100" value="${e(candidate.name)}" placeholder="核对材料名称"></label><label class="field">货号<input name="code" maxlength="80" value="${e(candidate.code)}"></label><label class="field">供应商<input name="supplier" maxlength="100" value="${e(candidate.supplier)}"></label><label class="field full">规格<input name="spec" maxlength="200" value="${e(candidate.spec)}" placeholder="成分、克重、幅宽、颜色或辅料规格"></label><label class="field">单件用量<input name="amount" type="number" min="0.0001" step="any" value="${e(candidate.amount)}" placeholder="可稍后补充"></label><label class="field">单位<input name="unit" required maxlength="12" value="${e(candidate.unit)}"></label></div><p class="modal-note">采用后加入本样衣 BOM，并关联材料库和供应商。规格或货号不同的材料会分别留存。</p>`, '确认采用', form => {
    const item = { id: uid('bom'), category: form.get('category'), name: form.get('name').trim(), code: form.get('code').trim(), supplier: form.get('supplier').trim(), spec: form.get('spec').trim(), amount: form.get('amount'), unit: form.get('unit').trim(), recordId: candidate.recordId };
    if (!item.name || !item.unit) { showAlert('请核对名称和单位。'); return; }
    if (candidate.bomId) {
      const index = order.bom.findIndex(material => material.id === candidate.bomId);
      order.bom[index] = { ...item, id: candidate.bomId };
      if (order.materialReceipts?.[candidate.bomId]) order.materialReceipts[candidate.bomId].needsReview = true;
    } else {
      order.bom.push(item);
      candidate.confirmed = true;
    }
    upsertAsset({ ...item, source: '样衣材料确认', orderId: order.id });
    if (item.supplier) upsertAsset({ category: '供应商', name: item.supplier, code: '', spec: '', supplier: '', source: '样衣材料确认', orderId: order.id, recordId: candidate.recordId });
    // New BOM content invalidates downstream confirmation while retaining prior records.
    invalidate(order, 'bom');
    log(order, `采用${item.category}「${item.name}」，已归入样衣 BOM 和公司资产`);
    const saved = save(); modal.close(); renderDetail(order);
    if (saved) showAlert('已加入 BOM，并归类到公司资产', 'success');
    else showAlert('浏览器存储空间不足，本次修改仅保留在当前页面。', 'error');
  });
}
function assetNameKey(value) {
  return String(value || '').trim().toLowerCase();
}
function upsertAsset(item, assets = state.assets) {
  const signature = [item.category, item.code, item.name, item.spec, item.supplier].map(assetNameKey).join('|');
  let asset = assets.find(entry => entry.signature === signature);
  if (!asset) {
    asset = { id: uid('asset'), signature, category: item.category, name: item.name, code: item.code || '', spec: item.spec || '', supplier: item.supplier || '', orderIds: [], sources: [] };
    assets.push(asset);
  }
  if (item.orderId) {
    const source = { orderId: item.orderId, recordId: item.recordId || null, label: item.source, at: now() };
    if (!asset.orderIds.includes(item.orderId)) asset.orderIds.push(item.orderId);
    if (!asset.sources.some(entry => entry.orderId === source.orderId && entry.recordId === source.recordId && entry.label === source.label)) asset.sources.push(source);
  }
  return asset;
}
function invalidateSampleDependents(order, key) {
  if (key === 'development' && order.developmentRounds?.some(round => round.completedAt)) {
    order.developmentRounds = order.developmentRounds.map(({ completedAt, completedBy, ...round }) => round);
  }
  for (const [task, dependencies] of Object.entries(sampleTaskDependencies)) {
    if (!dependencies.includes(key)) continue;
    order.tasks[task] = false;
    invalidateSampleDependents(order, task);
  }
  if (order.snapshot) order.snapshotNeedsReview = true;
}

function invalidate(order, key) {
  order.tasks[key] = false;
  invalidateSampleDependents(order, key);
}

function requireTaskPrerequisites(order, key) {
  const missing = missingLabels(order, key);
  if (!missing) return true;
  showAlert(`请先完成 ${missing}`);
  return false;
}

function editProcess(order) {
  if (order.kind !== 'sample' || !requireTaskPrerequisites(order, 'process')) return;
  openModal('上传工艺单', `<label class="field">选择 PDF 工艺单<input name="processFiles" type="file" accept="application/pdf,.pdf" multiple aria-describedby="process-file-help"><span id="process-file-help" class="field-hint">支持多页、包含多个单品的客户工艺单，可一次选择多份 PDF。</span></label>${processFilesHTML(order.processFiles)}<label class="field">补充说明（选填）<textarea name="process" maxlength="20000" style="min-height:120px" placeholder="如果 PDF 中已有完整要求，这里可以不填">${e(order.process)}</textarea></label><div class="spacer"></div><label class="field">样衣工核对项（选填，每行一项）<textarea name="checks" maxlength="10000">${e(order.checks.join('\n'))}</textarea></label><p class="modal-note">PDF 将与本产前样的确认版本一起留存。后续修改工艺单会要求重新确认相关结果。</p>`, '保存工艺单', async form => {
    const process = form.get('process').trim();
    const selected = form.getAll('processFiles').filter(file => file.name);
    const dialogForm = modal.querySelector('form');
    const actor = recordActor();
    if (selected.some(file => file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf'))) { showAlert('工艺单仅支持 PDF 文件。'); return; }
    const filesChanged = selected.length > 0;
    const existing = order.processFiles || [];
    if (!process && !existing.length && !filesChanged) { showAlert('请上传至少一份 PDF 工艺单，或补充工艺要求。'); return; }
    const checks = form.get('checks').split('\n').map(line => line.trim()).filter(Boolean);
    const checksChanged = checks.join('\n') !== order.checks.join('\n');
    if (process !== order.process || checksChanged || filesChanged) {
      const previousOrder = structuredClone(order);
      const uploads = selected.map(file => ({ key: uid('process-file'), file }));
      const newKeys = uploads.map(({ key }) => key);
      try {
        await storeProcessFiles(uploads);
        if (!modal.open || !dialogForm.isConnected) {
          await deleteProcessFiles(newKeys);
          return;
        }
        const uploadedFiles = uploads.map(({ key, file }) => ({ name: file.name, size: file.size, storageKey: key }));
        const replacedNames = new Set(uploadedFiles.map(file => file.name));
        const previous = order.process;
        order.process = process;
        order.processFiles = [...existing.filter(file => !replacedNames.has(file.name)), ...uploadedFiles];
        order.checks = checks;
        invalidate(order, 'process');
        if (order.processFiles.length) order.tasks.process = true;
        order.records.push({ id: uid('record'), type: '工艺资料', text: `工艺单更新${process ? `\n${process}` : ''}${previous ? `\n\n上一版\n${previous}` : ''}`, ...actor, at: now(), files: uploadedFiles });
        log(order, filesChanged ? '保存 PDF 工艺单，相关制作与确认结果待复核' : '更新工艺单说明', actor);
        if (!save()) { Object.assign(order, previousOrder); await deleteProcessFiles(newKeys); return; }
      } catch (_) {
        Object.assign(order, previousOrder);
        await deleteProcessFiles(newKeys).catch(() => {});
        showAlert('PDF 工艺单未能保存，请检查浏览器可用空间后重试。', 'error');
        return;
      }
    }
    modal.close(); renderDetail(order);
    showAlert('工艺单已保存', 'success');
  });
}

function confirmTask(order, key) {
  if (order.kind === 'sample' && ['development', 'sample'].includes(key)) return;
  const task = tasksFor(order).find(item => item.key === key);
  if (!task || taskCompleted(order, key)) return;
  if (!requireTaskPrerequisites(order, key)) return;
  if (key === 'process' && !order.process.trim() && !order.processFiles?.length) { editProcess(order); return; }
  if (key === 'bom' && (!order.bom.length || order.bom.some(item => !item.amount || !item.supplier || !item.spec))) {
    showAlert('请先在材料信息中核对规格、供应商及单件用量，再确认 BOM。'); return;
  }
  let fields = '';
  if (key === 'quote') fields = `<label class="field">报价单价（元 / 件）<input name="quote" type="number" min="0.01" step="0.01" required value="${order.quote || ''}"></label><div class="spacer"></div>`;
  if (key === 'pattern') fields = `<label class="field">版型版本及尺码范围<input name="pattern" required maxlength="200" value="${e(order.pattern)}" placeholder="例如 首版 · S–XXL"></label><div class="spacer"></div>`;
  if (key === 'outsource') fields = `<label class="field">外发工厂<input name="factory" required maxlength="100" value="${e(order.factory)}"></label><div class="spacer"></div>`;
  if (key === 'payment') fields = `<label class="field">本订单累计已收金额（元）<input name="received" type="number" min="${order.quote * order.quantity}" step="0.01" required value="${order.received || order.quote * order.quantity}"></label><div class="spacer"></div>`;
  openModal(task.label, `${fields}<label class="field">${['internal','customer','qcInternal','qcCustomer'].includes(key) ? '确认依据 / 检验结果' : '处理结果'}<textarea name="result" required maxlength="10000" placeholder="写下确认结果，或粘贴对应沟通记录"></textarea></label><p class="modal-note">填写人：${e(actorLabel(recordActor()))}</p>`, '记录并确认', form => {
    if (taskCompleted(order, key) || !requireTaskPrerequisites(order, key)) return;
    const result = form.get('result').trim();
    if (!result) { showAlert('请补充处理结果。'); return; }
    if (key === 'quote') order.quote = Number(form.get('quote'));
    if (key === 'pattern') order.pattern = form.get('pattern').trim();
    if (key === 'outsource') {
      order.factory = form.get('factory').trim();
      upsertAsset({ category: '供应商', name: order.factory, spec: '外发工厂', orderId: order.id, source: '外发交接记录' });
    }
    if (key === 'payment') order.received = Number(form.get('received'));
    if (order.kind === 'sample') invalidateSampleDependents(order, key);
    order.tasks[key] = true;
    if (key === 'sample') order.madeAt = now();
    order.records.push({ id: uid('record'), type: task.label, text: result, ...recordActor(), at: now(), files: [] });
    if (key === 'final') {
      order.snapshot = { process: order.process, processFiles: structuredClone(order.processFiles || []), pattern: order.pattern, patternFiles: structuredClone(order.patternFiles || []), bomFiles: structuredClone(order.bomFiles || []), bom: structuredClone(order.bom), checks: [...order.checks], at: now(), version: (order.snapshot?.version || 0) + 1 };
      order.snapshotNeedsReview = false;
      upsertAsset({ category: '款式', name: order.name, code: order.id, spec: `${order.customer} · 确认版本 V${order.snapshot.version}`, source: '最终生产资料归档', orderId: order.id });
    }
    log(order, `确认「${task.label}」\n${result}`);
    const saved = save(); modal.close(); renderDetail(order);
    if (saved) showAlert('确认结果已记录', 'success');
    else showAlert('浏览器存储空间不足，本次修改仅保留在当前页面。', 'error');
  });
}

function printSample(order) {
  if (!order.process.trim() && !order.processFiles?.length) { showAlert('请先上传工艺单，再打印样衣工单。'); return; }
  const checks = order.checks.length ? order.checks : ['核对面辅料与本次 BOM', '按工艺单逐项制作', '核对版型、尺码及尺寸', '检查成衣外观，反馈异常'];
  const processFiles = order.processFiles?.length ? `<ul>${order.processFiles.map(file => `<li>${e(file.name)}</li>`).join('')}</ul><p>原始 PDF 工艺单已归档于产前样项目。</p>` : '';
  document.querySelector('#print-root').innerHTML = `<h1>样衣制作工单</h1><div class="print-info"><span>${subjectOf(order)} ${e(order.id)}</span><span>客户 ${e(order.customer)}</span><span>产品 ${e(order.name)}</span><span>打印日期 ${dateLabel(localDate())}</span><span>版型 ${e(order.pattern || '待确认')}</span><span>工艺状态 ${order.tasks.process ? '已确认' : '待确认'}</span></div><h2>工艺要求</h2><div class="print-block">${e(order.process)}${processFiles}</div><h2>面辅料 BOM</h2>${bomHTML(order, true)}<h2>制作与核对</h2><table class="print-table"><thead><tr><th>核对项</th><th>完成</th><th>异常 / 备注</th></tr></thead><tbody>${checks.map(check => `<tr><td>${e(check)}</td><td style="width:60px">□</td><td style="width:160px"></td></tr>`).join('')}</tbody></table><div class="print-sign"><span>样衣工 __________</span><span>组长核对 __________</span><span>日期 __________</span></div>`;
  window.print();
}
function editOrder(order) {
  const isSample = order.kind === 'sample';
  openModal(isSample ? '编辑产前样' : '生产订单信息', `<div class="form-grid"><label class="field">客户<input name="customer" required value="${e(order.customer)}" maxlength="100" ${isSample ? '' : 'readonly'}></label><label class="field">${isSample ? '样衣名称' : '产品'}<input name="name" required value="${e(order.name)}" maxlength="100" ${isSample ? '' : 'readonly'}></label><label class="field">${isSample ? '预计生产数量（选填）' : '生产数量（件）'}<input name="quantity" type="number" min="1" max="100000000" step="1" ${isSample ? '' : 'required'} value="${order.quantity || ''}"></label><label class="field">${isSample ? '打样交期（选填）' : '生产交期'}<input name="due" type="date" value="${e(order.due)}" ${isSample ? '' : 'required'}></label></div>`, '保存', form => {
    const customer = form.get('customer').trim();
    const name = form.get('name').trim();
    if (!customer || !name) return;
    const quantity = Number(form.get('quantity')) || 0;
    if (!isSample && quantity !== order.quantity) {
      for (const item of order.bom) {
        const receipt = order.materialReceipts?.[item.id];
        if (receipt) receipt.required = Number(item.amount) > 0 ? Number(item.amount) * quantity : null;
      }
      ['bulk','outsource','qcInternal','qcCustomer','payment'].forEach(key => { order.tasks[key] = false; });
      log(order, `生产数量由 ${order.quantity} 调整为 ${quantity}，大货及交付结果待复核`);
    }
    Object.assign(order, { customer, name, quantity, due: form.get('due') });
    log(order, `更新${subjectOf(order)}信息`);
    save();
    modal.close();
    if (location.hash.startsWith('#order/')) renderDetail(order);
    else renderHome(document.querySelector('#order-search').value);
  });
}
function showAsset(id) {
  const asset = state.assets.find(item => item.id === id);
  if (!asset) return;
  const details = [['规格', asset.spec], ['供应商', asset.supplier], ['货号', asset.code]].filter(([, value]) => value);
  openModal(asset.name, `${details.length ? readOnlyFields(details, '资产资料') + '<div class="spacer"></div>' : ''}<h3>关联样衣与订单</h3><div class="checklist">${asset.orderIds.map(orderId => { const order = state.orders.find(item => item.id === orderId); return `<a class="task-row" data-close href="#order/${e(orderId)}">${order ? subjectOf(order) + ' · ' : ''}${e(order?.name || orderId)}<span class="arrow">›</span></a>`; }).join('')}</div><div class="spacer"></div><h3>资料来源</h3><div class="checklist">${asset.sources.map(source => { const order = state.orders.find(item => item.id === source.orderId); const record = order?.records.find(item => item.id === source.recordId); return `<div class="source-note">${e(source.label)} · ${e(order?.id || source.orderId)}${record?.text ? '\n' + e(record.text) : ''}</div>`; }).join('')}</div>`, '', null);
}

workspaceContent.addEventListener('click', event => {
  const button = event.target.closest('[data-action]');
  if (!button) return;
  if (['edit-quotation-record', 'delete-quotation-record'].includes(button.dataset.action)) {
    if (!requireQuotationPermission()) return;
    const { customer: customerId, id, quoteType } = button.dataset;
    const customer = state.assets.find(asset => asset.id === customerId && asset.category === '客户');
    const batch = quoteType === 'batch';
    const record = customer?.[batch ? 'batchQuotationHistory' : 'quotationHistory']?.find(item => item.id === id);
    if (!record) return;
    if (button.dataset.action === 'delete-quotation-record') deleteQuotationRecord(customer, record, quoteType);
    else if (batch) editBatchQuotation(customer, record);
    else openQuotationDraft(customer, record, true);
    return;
  }
  if (['download-client-quote', 'history-quote', 'history-batch'].includes(button.dataset.action) && !requireQuotationPermission()) return;
  if (button.dataset.action === 'download-client-quote') {
    downloadClientQuotation();
    return;
  }
  if (button.dataset.action === 'remove-quote-photo') {
    delete quotationDraft.photo;
    saveQuotationDraft();
    renderQuotationCalculator();
    app.querySelector('#quote-photo-input').focus();
    return;
  }
  if (button.dataset.action === 'add-quote-line') {
    const category = button.dataset.category;
    const id = uid('cost');
    quotationDraft.lines.push({ id, category, name: '', unitPrice: '', usage: '' });
    saveQuotationDraft();
    renderQuotationCalculator();
    app.querySelector(`[data-quote-row="${CSS.escape(id)}"] input`).focus();
    return;
  }
  if (button.dataset.action === 'remove-quote-line') {
    quotationDraft.lines = quotationDraft.lines.filter(line => line.id !== button.dataset.id);
    saveQuotationDraft();
    renderQuotationCalculator();
    return;
  }
  if (button.dataset.action === 'save-quote-draft') {
    storeQuotationDraft();
    return;
  }
  if (button.dataset.action === 'clear-quote') {
    replaceQuotationDraft(createQuotationDraft());
    return;
  }
  if (button.dataset.action === 'restore-quote-draft') {
    if (state.savedQuotationDraft) replaceQuotationDraft(migrateQuotationDraft(structuredClone(state.savedQuotationDraft)));
    return;
  }
  if (button.dataset.action === 'save-quote') {
    saveQuotation();
    return;
  }
  if (button.dataset.action === 'history-quote') {
    const customer = state.assets.find(asset => asset.id === button.dataset.customer && asset.category === '客户');
    const quote = customer?.quotationHistory?.find(entry => entry.id === button.dataset.id);
    if (!quote) return;
    openModal('单品报价明细', savedQuotationMarkup(quote), '', null, '', {
      tools: `
        <button type="button" class="quote-action-icon" id="edit-history-quote" aria-label="编辑单品报价明细" title="编辑单品报价明细">${quotationActionIcon('edit')}</button>
        <button type="button" class="quote-action-icon" id="requote-style" aria-label="同款新报价" title="同款新报价">${quotationActionIcon('copy')}</button>
        <button type="button" class="quote-action-icon quote-action-delete" id="delete-history-quote" aria-label="删除单品报价明细" title="删除单品报价明细">${quotationActionIcon('trash')}</button>`,
      download: `<button type="button" class="quote-action-icon quote-action-download" id="download-history-quote" aria-label="下载单品报价明细 PNG" title="下载单品报价明细 PNG">${quotationActionIcon('download')}</button>`
    });
    modal.querySelector('#edit-history-quote').onclick = () => openQuotationDraft(customer, quote, true);
    modal.querySelector('#delete-history-quote').onclick = () => deleteQuotationRecord(customer, quote, 'single');
    modal.querySelector('#requote-style').onclick = () => openQuotationDraft(customer, quote, false);
    modal.querySelector('#download-history-quote').onclick = () => downloadClientQuotation(quote, quote);
    return;
  }
  if (button.dataset.action === 'history-batch') {
    const customer = state.assets.find(asset => asset.id === button.dataset.customer);
    const batch = customer?.batchQuotationHistory?.find(entry => entry.id === button.dataset.id);
    if (batch) showBatchQuotation(customer, batch);
    return;
  }
  const order = button.dataset.action === 'edit-order' && button.dataset.id
    ? state.orders.find(item => item.id === button.dataset.id) : currentOrder();
  const action = button.dataset.action;
  if (attributedOrderActions.has(action) && !requireEmployee()) return;
  if (action === 'new') newSample();
  else if (action === 'edit-staff') editStaff(button.dataset.position);
  else if (action === 'add-staff') editStaff();
  else if (action === 'manage-admins') editStaffAdministrators();
  else if (action === 'delete-sample') deleteSample(state.orders.find(item => item.id === button.dataset.id));
  else if (action === 'track-sample') trackSample(state.orders.find(item => item.id === button.dataset.id));
  else if (action === 'choose-sample') location.hash = 'samples/ready';
  else if (action === 'new-purchase') editPurchase();
  else if (action === 'view-purchase') {
    const purchase = (state.purchases || []).find(entry => entry.id === button.dataset.id);
    if (purchase) viewPurchase(purchase);
  }
  else if (action === 'asset') showAsset(button.dataset.id);
  else if (order) {
    if (action === 'record') saveRecord(order);
    if (action === 'task') confirmTask(order, button.dataset.key);
    if (action === 'edit-process') editProcess(order);
    if (action === 'edit-quote') editQuote(order);
    if (action === 'link-sample-quote' && order.kind === 'sample') linkSampleQuote(order);
    const roundIndex = button.dataset.round === undefined ? undefined : Number(button.dataset.round);
    if (action === 'upload-sample-files' && Object.hasOwn(sampleUploadTypes, button.dataset.key)) uploadSampleFiles(order, button.dataset.key, roundIndex);
    if (action === 'confirm-sample-round') confirmDevelopmentRound(order, roundIndex);
    if (action === 'convert-sample-round') convertDevelopmentRound(order, roundIndex);
    if (action === 'add-bom-item') adoptCandidate(order, { category: '面料', unit: '米' });
    if (action === 'print') printSample(order);
    if (action === 'edit-order') editOrder(order);
    if (action === 'repeat') arrangeProduction(order);
    if (action === 'toggle-sample-pause' && order.kind === 'sample') {
      order.paused = !order.paused;
      log(order, order.paused ? '搁置产前样项目' : '恢复产前样项目');
      save();
      renderDetail(order);
    }
    if (action === 'bom-item' && order.kind === 'sample') { const item = order.bom.find(material => material.id === button.dataset.id); adoptCandidate(order, { ...item, bomId: item.id }); }
    if (action === 'candidate') adoptCandidate(order, order.candidates.find(item => item.id === button.dataset.id));
    if (action === 'dismiss') {
      const candidate = order.candidates.find(item => item.id === button.dataset.id);
      candidate.dismissed = true;
      log(order, `忽略材料建议「${candidate.name}」`);
      save();
      renderDetail(order);
    }
  }
});
staffPicker.onchange = () => {
  if (account) return;
  const nextState = { ...state, employee: staffPicker.value };
  if (save(nextState)) state = nextState;
  renderStaffPicker();
  if (modal.open) modal.close();
  render();
};
if (account) window.addEventListener('focus', async () => {
  try {
    const response = await fetch('/api/workbench/access');
    if (response.status === 401) { location.replace('/signin.html'); return; }
    if (!response.ok) return;
    const updated = await response.json();
    if (updated.id !== account.id) { location.reload(); return; }
    if (JSON.stringify(updated) === JSON.stringify(account)) return;
    account = updated;
    if (modal.open) modal.close();
    renderStaffPicker();
    render();
  } catch { /* Keep the current view when the local server is unavailable. */ }
});
addWorkbenchExamples();
installSampleScenarios();
addConversionDemoRound();
addExampleQuotationDraft();
renderStaffPicker();
window.addEventListener('hashchange', () => {
  selectedPhase = null;
  selectedSampleStep = null;
  closeMobileSidebar();
  render();
  window.scrollTo(0, 0);
});
if (Object.hasOwn(state, 'quotations')) {
  delete state.quotations;
  save();
}
render();
