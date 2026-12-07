import { normalizePurchase } from './purchaseOrderModel.js';
import { openLocalPersistence, persistLocalState } from './localPersistence.js';
let persistedState;
export async function initializeStorage() {
  persistedState = await openLocalPersistence();
  if (!persistedState) {
    const legacy = localStorage.getItem(STORAGE_KEY);
    if (legacy) {
      persistedState = JSON.parse(legacy);
      await persistLocalState(persistedState);
    }
  }
  // Remove only the migrated business snapshot, after the transaction commits.
  if (persistedState) localStorage.removeItem(STORAGE_KEY);
}
export const STORAGE_KEY = 'aopin-order-workbench-v2';
const id = prefix => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`;
const now = () => new Date().toISOString();

const seededStyles = [
  { id: 'QH-STYLE-01', style: '夏季运动短袖', styleNumber: 'QH-2027-001', photo: '/images/school-short-sleeve.png', quantityMode: 'matrix', colors: [{ name: '白色', sizes: [{ size: 'S', quantity: 80 }, { size: 'M', quantity: 120 }, { size: 'L', quantity: 100 }] }, { name: '藏青', sizes: [{ size: 'S', quantity: 60 }, { size: 'M', quantity: 100 }, { size: 'L', quantity: 80 }] }], lines: [{ id: 'seed-line-1', category: '面料', name: '速干针织布', unitPrice: 32, usage: 0.55 }, { id: 'seed-line-2', category: '辅料', name: '领口罗纹及织唛', unitPrice: 4.5, usage: 1 }, { id: 'seed-line-3', category: '工艺', name: '印花与车缝', unitPrice: 6, usage: 1 }], fixedCosts: { 工价: 18, 管理费: 6 } },
  { id: 'QH-STYLE-02', style: '春季运动长袖', styleNumber: 'QH-2027-002', photo: '/images/school-long-sleeve.png', quantityMode: 'total', totalQuantity: 360, colors: [{ name: '', sizes: [] }], lines: [{ id: 'seed-line-4', category: '面料', name: '速干针织布', unitPrice: 32, usage: 0.72 }, { id: 'seed-line-5', category: '辅料', name: '涤纶织唛', unitPrice: 1.8, usage: 1 }, { id: 'seed-line-6', category: '工艺', name: '印花与车缝', unitPrice: 5, usage: 1 }], fixedCosts: { 工价: 20, 管理费: 6 } },
  { id: 'QH-STYLE-03', style: '春季校服长裤', styleNumber: 'QH-2027-003', photo: '/images/school-trousers.png', quantityMode: 'total', totalQuantity: 320, colors: [{ name: '', sizes: [] }], lines: [{ id: 'seed-line-7', category: '面料', name: '校服针织布', unitPrice: 30, usage: 0.8 }, { id: 'seed-line-8', category: '辅料', name: '松紧带及织唛', unitPrice: 3.2, usage: 1 }, { id: 'seed-line-9', category: '工艺', name: '车缝加工', unitPrice: 4, usage: 1 }], fixedCosts: { 工价: 19, 管理费: 5 } },
  { id: 'QH-STYLE-04', style: '春季校服短裤', styleNumber: 'QH-2027-004', photo: '/images/school-shorts.png', quantityMode: 'total', totalQuantity: 280, colors: [{ name: '', sizes: [] }], lines: [{ id: 'seed-line-10', category: '面料', name: '校服针织布', unitPrice: 30, usage: 0.58 }, { id: 'seed-line-11', category: '辅料', name: '松紧带', unitPrice: 2, usage: 1 }, { id: 'seed-line-12', category: '工艺', name: '车缝加工', unitPrice: 4, usage: 1 }], fixedCosts: { 工价: 16, 管理费: 5 } },
  { id: 'QH-STYLE-05', style: '秋季运动外套', styleNumber: 'QH-2027-011', photo: '/images/school-jacket.png', quantityMode: 'total', totalQuantity: 240, colors: [{ name: '', sizes: [] }], lines: [{ id: 'seed-line-13', category: '面料', name: '藏青双面布', unitPrice: 48, usage: 1.2 }, { id: 'seed-line-14', category: '辅料', name: '5号尼龙拉链', unitPrice: 2.8, usage: 1 }, { id: 'seed-line-15', category: '工艺', name: '胸标绣花', unitPrice: 4, usage: 1 }], fixedCosts: { 工价: 28, 管理费: 8 } },
  { id: 'QH-STYLE-06', style: '红白拼色运动外套', styleNumber: 'QH-2027-012', photo: '/images/school-red-white-jacket.png', quantityMode: 'total', totalQuantity: 180, colors: [{ name: '', sizes: [] }], lines: [{ id: 'seed-line-16', category: '面料', name: '红白拼色双面布', unitPrice: 46, usage: 1.15 }, { id: 'seed-line-17', category: '辅料', name: '蓝色尼龙拉链', unitPrice: 2.8, usage: 1 }, { id: 'seed-line-18', category: '工艺', name: '拼色车缝及绣花', unitPrice: 7, usage: 1 }], fixedCosts: { 工价: 29, 管理费: 8 } },
  { id: 'QH-STYLE-07', style: '女童校服西装', styleNumber: 'QH-2027-013', photo: '/images/school-girls-blazer.png', quantityMode: 'total', totalQuantity: 120, colors: [{ name: '', sizes: [] }], lines: [{ id: 'seed-line-19', category: '面料', name: '藏青制服呢', unitPrice: 55, usage: 1.35 }, { id: 'seed-line-20', category: '辅料', name: '校徽及纽扣', unitPrice: 5, usage: 1 }, { id: 'seed-line-21', category: '工艺', name: '西装整烫', unitPrice: 12, usage: 1 }], fixedCosts: { 工价: 38, 管理费: 10 } },
  { id: 'QH-STYLE-08', style: '女童百褶裙', styleNumber: 'QH-2027-014', photo: '/images/school-girls-pleated-skirt.png', quantityMode: 'total', totalQuantity: 120, colors: [{ name: '', sizes: [] }], lines: [{ id: 'seed-line-22', category: '面料', name: '藏青制服呢', unitPrice: 55, usage: 0.8 }, { id: 'seed-line-23', category: '辅料', name: '侧拉链及织唛', unitPrice: 3, usage: 1 }, { id: 'seed-line-24', category: '工艺', name: '百褶定型', unitPrice: 8, usage: 1 }], fixedCosts: { 工价: 26, 管理费: 7 } },
  { id: 'YD-STYLE-01', style: '训练系列速干短袖', styleNumber: 'YD-2027-021', photo: '/images/school-short-sleeve.png', quantityMode: 'total', totalQuantity: 500, colors: [{ name: '', sizes: [] }], lines: [{ id: 'seed-line-25', category: '面料', name: '速干针织布', unitPrice: 32, usage: 0.55 }, { id: 'seed-line-26', category: '辅料', name: '运动领标', unitPrice: 2.5, usage: 1 }, { id: 'seed-line-27', category: '工艺', name: '胸前印花', unitPrice: 5, usage: 1 }], fixedCosts: { 工价: 18, 管理费: 6 } },
  { id: 'YD-STYLE-02', style: '训练系列长袖上衣', styleNumber: 'YD-2027-022', photo: '/images/school-long-sleeve.png', quantityMode: 'total', totalQuantity: 300, colors: [{ name: '', sizes: [] }], lines: [{ id: 'seed-line-28', category: '面料', name: '速干针织布', unitPrice: 32, usage: 0.72 }, { id: 'seed-line-29', category: '辅料', name: '运动领标', unitPrice: 2.5, usage: 1 }, { id: 'seed-line-30', category: '工艺', name: '袖口拼接', unitPrice: 5, usage: 1 }], fixedCosts: { 工价: 20, 管理费: 6 } },
  { id: 'YD-STYLE-03', style: '训练系列运动长裤', styleNumber: 'YD-2027-023', photo: '/images/school-trousers.png', quantityMode: 'total', totalQuantity: 300, colors: [{ name: '', sizes: [] }], lines: [{ id: 'seed-line-31', category: '面料', name: '运动针织布', unitPrice: 30, usage: 0.8 }, { id: 'seed-line-32', category: '辅料', name: '松紧带', unitPrice: 2, usage: 1 }, { id: 'seed-line-33', category: '工艺', name: '车缝加工', unitPrice: 5, usage: 1 }], fixedCosts: { 工价: 20, 管理费: 6 } }
];

const quote = (id, quoteNumber, customer, styles, status, savedAt) => {
  const value = { id, quoteNumber, customer, contact: customer === '青禾学校' ? '周老师' : '陈经理', contactPhone: customer === '青禾学校' ? '13800002810' : '13900006402', quoteOwner: '林总', status, styles: structuredClone(styles), marginFactor: 0.8, includesTax: false, includesShipping: false, quantity: 0, grandTotal: 0, savedAt, updatedAt: savedAt };
  const totals = value.styles.map(style => quotationTotals(style, value.marginFactor));
  value.quantity = totals.reduce((sum, item) => sum + item.quantity, 0);
  value.grandTotal = totals.reduce((sum, item) => sum + item.grandTotal, 0);
  return value;
};

const seededQuotes = [
  quote('QUOTE-SEED-SPRING', 'Q-20261201-001', '青禾学校', seededStyles.slice(0, 4), 'confirmed', '2026-12-01T09:00:00.000Z'),
  quote('QUOTE-SEED-AUTUMN', 'Q-20261202-002', '青禾学校', seededStyles.slice(4, 8), 'confirmed', '2026-12-02T10:00:00.000Z'),
  quote('QUOTE-SEED-SPORTS', 'Q-20261203-003', '远岸运动', seededStyles.slice(8), 'quoting', '2026-12-03T10:00:00.000Z')
];

export const ORIGINAL_DEMO_ROLES = [
  { name: '老板', group: '管理层', title: '老板', duty: '参与打样核价与报价', employees: ['林总'] },
  { name: '老板娘', group: '管理层', title: '老板娘', duty: '参与报价，核对出货与回款', employees: ['妮妮'] },
  { name: '主管', group: '管理层', title: '主管', duty: '参与报价，协调打样备料和大货进度', employees: ['姐姐'] },
  { name: '财务', group: '管理层', title: '财务', duty: '核对采购单、出货、应收与结款', employees: ['妮妮'] },
  { name: '业务员', group: '客户跟进', title: '业务员', duty: '对接客户、递交报价、创建打样项目、寄样反馈和交付后再次下单', employees: [] },
  { name: '理单员', group: '产前样组', title: '客户指定经办人', duty: '确认产前样资料并建立首次大货订单', employees: ['陈师傅'] },
  { name: '设计师', group: '产前样组', title: '设计', duty: '拆解款式图、维护工艺文件，跟进客户修改', employees: ['小钟'] },
  { name: '版师', group: '产前样组', title: '制版', duty: '维护版型文件、放码和尺寸资料', employees: ['林师傅'] },
  { name: '样衣负责人', group: '产前样组', title: '样衣制作', duty: '制作和修改样衣，拍照留档，登记样衣去向', employees: ['婶婶'] },
  { name: '采购负责人', group: '大货组', title: '采购', duty: '采购面料和里布，确认大货实样色卡', employees: ['水东', '姐姐'] },
  { name: '仓库收货', group: '大货组', title: '收货', duty: '按采购单核对到货，登记实收、缺料与齐套情况', employees: ['许师傅'] },
  { name: '仓库发料', group: '大货组', title: '发料', duty: '按已放行工单发料，登记领用和去向', employees: ['肖师傅'] },
  { name: '裁床', group: '大货组', title: '裁剪', duty: '按确认版纸样和尺码配比裁剪，交接裁片', employees: [] },
  { name: '外发经办', group: '大货组', title: '外发', duty: '交接印花、绣花或缝制外发，跟进回厂检查', employees: [] },
  { name: '生产线', group: '大货组', title: '生产', duty: '按确认产前样和工单生产，记录进度与异常', employees: [] },
  { name: '质检员', group: '大货组', title: '质检', duty: '按确认产前样核对尺寸和工艺，登记检验结果', employees: ['罗师傅'] },
  { name: '后整包装', group: '大货组', title: '包装', duty: '按客户要求套袋、装箱并核对件数', employees: [] },
  { name: '交付经办', group: '大货组', title: '交付', duty: '登记出货和签收，跟进客户抽检结果', employees: [] }
];

export function mergeOriginalDemoStaff(state) {
  state.roles ||= [];
  state.employees ||= [];
  let changed = false;
  const roleMap = new Map(state.roles.map(role => [role.name, role]));
  for (const seed of ORIGINAL_DEMO_ROLES) {
    let role = roleMap.get(seed.name);
    if (!role) {
      role = { name: seed.name, group: seed.group, title: seed.title, duty: seed.duty, permissions: [] };
      state.roles.push(role);
      roleMap.set(seed.name, role);
      changed = true;
    } else {
      for (const key of ['group', 'title', 'duty']) if (!role[key]) { role[key] = seed[key]; changed = true; }
      if (!Array.isArray(role.permissions)) { role.permissions = []; changed = true; }
    }
  }
  const employeeMap = new Map(state.employees.map(employee => [employee.name, employee]));
  let generatedId = 1;
  for (const seed of ORIGINAL_DEMO_ROLES) for (const name of seed.employees) {
    let employee = employeeMap.get(name);
    if (!employee) {
      employee = { id: `EMP-ORIGINAL-${String(generatedId++).padStart(2, '0')}`, name, roles: [] };
      state.employees.push(employee);
      employeeMap.set(name, employee);
      changed = true;
    }
    employee.roles ||= [];
    if (!employee.roles.includes(seed.name)) { employee.roles.push(seed.name); changed = true; }
  }
  return changed;
}

export function initialState() {
  const jacket = seededStyles[4];
  const shorts = seededStyles[0];
  const redJacket = seededStyles[5];
  const makeRound = (id, name, photo, status, feedback = '') => ({
    id, name, status: '打样中', cover: photo, isPreproductionSample: false,
    works: {
      craft: { status: '已完成', assignee: '设计师', content: '按报价款式制作，领口、袖口与绣花位置按确认图执行。', attachments: [], updatedAt: '2026-12-03T09:00:00.000Z' },
      pattern: { status: '已完成', assignee: '版师', content: '按校服尺码段放码，关键部位尺寸复核。', attachments: [], updatedAt: '2026-12-03T10:00:00.000Z' },
      materials: { status: '已完成', assignee: '采购负责人', content: '物料按报价与样衣制作要求准备。', attachments: [], bomItems: [{ category: '面料', name: id.includes('JACKET') ? '藏青双面布' : '速干针织布', spec: id.includes('JACKET') ? '270 g/m² · 幅宽 155 cm' : '150D', supplier: '青禾面料', amount: 1, unit: '米' }, { category: '辅料', name: id.includes('JACKET') ? '5号尼龙拉链' : '领口罗纹及织唛', supplier: '青禾辅料', amount: 1, unit: '个' }], updatedAt: '2026-12-03T11:00:00.000Z' },
      sample: { status: '已完成', assignee: '样衣负责人', content: '样衣已完成，按本轮资料制作并留存款式照片。', attachments: [{ id: `${id}-PHOTO`, name: photo.split('/').at(-1), type: 'image/png', data: photo }], updatedAt: '2026-12-04T09:00:00.000Z' }
    },
    tracking: { status, feedback, location: '样衣室 A-03', updatedAt: '2026-12-04T10:00:00.000Z' }
  });
  const jacketProject = {
    id: 'SAMPLE-SEED-JACKET', name: jacket.style, customer: '青禾学校', photo: jacket.photo, createdFrom: 'quotation', quoteId: seededQuotes[1].id, quoteNumber: seededQuotes[1].quoteNumber, styleId: jacket.id, styleNumber: jacket.styleNumber, status: '已归档', quantity: 240, unitPrice: quotationTotals(jacket, 0.8).unitPrice, preproductionRoundId: 'ROUND-JACKET-02', endedAt: '2026-12-04T10:00:00.000Z',
    rounds: [makeRound('ROUND-JACKET-01', '第1轮', jacket.photo, '已反馈', '客户反馈：袖口略紧，调整后再确认。'), makeRound('ROUND-JACKET-02', '第2轮', jacket.photo, '已反馈', '客户确认样衣，可作为大货产前样。')]
  };
  jacketProject.rounds[1].isPreproductionSample = true;
  const shortProject = {
    id: 'SAMPLE-SEED-SHORT', name: shorts.style, customer: '青禾学校', photo: shorts.photo, createdFrom: 'quotation', quoteId: seededQuotes[0].id, quoteNumber: seededQuotes[0].quoteNumber, styleId: shorts.id, styleNumber: shorts.styleNumber, status: '已归档', quantity: 640, unitPrice: quotationTotals(shorts, 0.8).unitPrice, preproductionRoundId: 'ROUND-SHORT-01', endedAt: '2026-12-04T10:00:00.000Z', rounds: [makeRound('ROUND-SHORT-01', '第1轮', shorts.photo, '已反馈', '客户确认颜色和版型，可进入大货。')]
  };
  shortProject.rounds[0].isPreproductionSample = true;
  const redProject = {
    id: 'SAMPLE-SEED-RED', name: redJacket.style, customer: '青禾学校', photo: redJacket.photo, createdFrom: 'quotation', quoteId: seededQuotes[1].id, quoteNumber: seededQuotes[1].quoteNumber, styleId: redJacket.id, styleNumber: redJacket.styleNumber, status: '进行中', quantity: 180, unitPrice: quotationTotals(redJacket, 0.8).unitPrice, preproductionRoundId: '', rounds: [
      makeRound('ROUND-RED-01', '第1轮', redJacket.photo, '已反馈', '客户反馈：袖长偏短，调整后再确认。'),
      makeRound('ROUND-RED-02', '第2轮', redJacket.photo, '待客户确认', '已按反馈调整袖长，等待客户确认。')
    ]
  };
  const firstOrder = { id: 'PROD-SEED-JACKET-01', name: jacket.style, customer: '青禾学校', quantity: 240, due: '2026-12-20', unitPrice: quotationTotals(jacket, 0.8).unitPrice, status: '已交付', sourceType: 'sample', sourceId: `${jacketProject.id}:ROUND-JACKET-02`, sampleId: `${jacketProject.id}:ROUND-JACKET-02`, sourceQuoteId: seededQuotes[1].id, fabrics: ['藏青双面布'], deliveredAt: '2026-12-03', deliveryNote: '首批订单已交付，客户反馈正常。', qualityNote: '抽检通过。', qualityAttachments: [], createdAt: '2026-12-01T12:00:00.000Z' };
  const productionOrders = [
    firstOrder,
    { id: 'PROD-SEED-JACKET-02', name: jacket.style, customer: '青禾学校', quantity: 360, due: '2027-01-10', unitPrice: firstOrder.unitPrice, status: '进行中', sourceType: 'order', sourceId: firstOrder.id, sourceOrderId: firstOrder.id, sampleId: firstOrder.sampleId, sourceQuoteId: firstOrder.sourceQuoteId, fabrics: ['藏青双面布'], deliveredAt: '', deliveryNote: '', qualityNote: '', qualityAttachments: [], createdAt: '2026-12-04T09:00:00.000Z' },
    { id: 'PROD-SEED-SHORT-01', name: shorts.style, customer: '青禾学校', quantity: 640, due: '2026-12-28', unitPrice: quotationTotals(shorts, 0.8).unitPrice, status: '进行中', sourceType: 'sample', sourceId: `${shortProject.id}:ROUND-SHORT-01`, sampleId: `${shortProject.id}:ROUND-SHORT-01`, sourceQuoteId: seededQuotes[0].id, fabrics: ['速干针织布'], deliveredAt: '', deliveryNote: '', qualityNote: '', qualityAttachments: [], createdAt: '2026-12-03T09:00:00.000Z' }
  ];
  const seededPurchases = [
    { id: 'PO-SEED-JACKET-01', orderId: productionOrders[0].id, projectId: productionOrders[0].id, projectName: jacket.style, customer: '青禾学校', itemName: '藏青双面布', spec: '270 g/m² · 幅宽 155 cm', supplier: '青禾面料', purchaseQuantity: 300, unit: '米', supplierShipped: 300, warehouseReceived: 296, status: '已完成', note: '少量短装，按实收登记。', attachments: [], createdAt: '2026-12-01T12:00:00.000Z', updatedAt: '2026-12-03T12:00:00.000Z' },
    { id: 'PO-SEED-JACKET-02', orderId: productionOrders[1].id, projectId: productionOrders[1].id, projectName: jacket.style, customer: '青禾学校', itemName: '藏青双面布', spec: '270 g/m² · 幅宽 155 cm', supplier: '青禾面料', purchaseQuantity: 450, unit: '米', supplierShipped: 300, warehouseReceived: 300, status: '已采购', note: '分批到货，首批已签收。', attachments: [], createdAt: '2026-12-04T09:00:00.000Z', updatedAt: '2026-12-04T11:00:00.000Z' },
    { id: 'PO-SEED-SHORT-01', orderId: productionOrders[2].id, projectId: productionOrders[2].id, projectName: shorts.style, customer: '青禾学校', itemName: '速干针织布', spec: '150D', supplier: '青禾面料', purchaseQuantity: 400, unit: '米', supplierShipped: null, warehouseReceived: null, status: '待采购', note: '', attachments: [], createdAt: '2026-12-03T09:00:00.000Z', updatedAt: '2026-12-03T09:00:00.000Z' }
  ];
  const materials = [...new Map(seededStyles.flatMap(style => style.lines.filter(line => ['面料', '辅料'].includes(line.category)).map(line => [`${line.category}:${line.name}`, line]))).values()];
  const materialAssets = materials.map((line, index) => ({
    id: `ASSET-MATERIAL-${index + 1}`, category: line.category, name: line.name,
    spec: line.category === '面料' ? '按款式及批次确认' : '按款式工艺要求确认',
    unit: line.category === '面料' ? '米' : '个',
    supplier: line.category === '面料' ? '青禾面料' : '青禾辅料', active: true
  }));
  const state = {
    version: 3,
    activeRole: '老板', employee: '林总',
    assets: [
      { id: 'CUS-001', category: '客户', name: '青禾学校', contact: '周老师', contactPhone: '13800002810', note: '', active: true, orderIds: productionOrders.filter(order => order.customer === '青禾学校').map(order => order.id), sources: [], quotationHistory: seededQuotes.filter(item => item.customer === '青禾学校') },
      { id: 'CUS-002', category: '客户', name: '远岸运动', contact: '陈经理', contactPhone: '13900006402', note: '', active: true, orderIds: [], sources: [], quotationHistory: seededQuotes.filter(item => item.customer === '远岸运动') },
      { id: 'SUP-001', category: '供应商', name: '青禾面料', supplierType: ['面料'], contact: '赵师傅', contactPhone: '13700001182', active: true, orderIds: [], sources: [] },
      { id: 'SUP-002', category: '供应商', name: '青禾辅料', supplierType: ['辅料'], contact: '林小姐', contactPhone: '13600009021', active: true, orderIds: [], sources: [] },
      ...materialAssets,
      ...seededStyles.map(style => ({ id: `ASSET-${style.id}`, category: '款式', name: style.style, code: style.styleNumber, customer: style.id.startsWith('YD-') ? '远岸运动' : '青禾学校', photo: style.photo, active: true }))
    ],
    orders: [], purchases: seededPurchases.map(normalizePurchase), logs: [
      { id: 'LOG-SEED-01', at: '2026-12-02T10:00:00.000Z', actor: '林总', role: '老板', text: '保存报价草稿', object: '远岸运动 · 秋季运动外套' },
      { id: 'LOG-SEED-02', at: '2026-12-01T09:00:00.000Z', actor: '林总', role: '老板', text: '提交报价', object: '青禾学校 · Q-20261201-001' }
    ], savedQuotationDrafts: [],
    roles: [
      { name: '老板', group: '管理层', permissions: ['全部操作'] },
      { name: '老板娘', group: '管理层', permissions: ['全部操作'] },
      { name: '业务员', group: '客户跟进', permissions: ['查看报价', '创建打样'] },
      { name: '设计师', group: '产前样组', permissions: ['维护工艺', '上传样衣资料'] },
      { name: '采购负责人', group: '大货组', permissions: ['记录采购'] }
    ],
    employees: [{ id: 'EMP-001', name: '林总', roles: ['老板'] }, { id: 'EMP-002', name: '妮妮', roles: ['老板娘', '财务'] }, { id: 'EMP-003', name: '陈师傅', roles: ['理单员'] }],
    quotationDraft: { id: 'DRAFT-AOPIN-01', customer: '青禾学校', contact: '周老师', contactPhone: '13800002810', quoteOwner: '林总', activeStyleId: seededStyles[0].id, styles: structuredClone(seededStyles.slice(0, 4)), marginFactor: 0.8, includesTax: false, includesShipping: false },
    sampleProjects: [jacketProject, shortProject, redProject],
    productionOrders,
    demoSeedVersion: 5
  };
  for (let i = 0; i < 22; i++) {
    const suffix = String(i + 1).padStart(2, '0');
    const date = new Date(Date.UTC(2026, 10, 24 - i, 9)).toISOString();
    const style = { ...seededStyles[i % 8], id: 'STYLE-DEMO-' + suffix, styleNumber: 'QH-DEMO-' + suffix };
    const record = quote('QUOTE-DEMO-BULK-' + suffix, 'Q-DEMO-' + suffix, '青禾学校', [style], 'confirmed', date);
    state.assets[0].quotationHistory.push(record);
    if (i >= 20) continue;
    const round = makeRound('ROUND-DEMO-' + suffix, '第1轮', style.photo, '已反馈');
    Object.assign(round, { isPreproductionSample: true, createdAt: date });
    round.works.materials.bomItems = style.lines.filter(line => ['面料', '辅料'].includes(line.category))
      .map(line => ({ id: line.id, category: line.category, name: line.name, amount: line.usage }));
    state.sampleProjects.push({
      id: 'SAMPLE-DEMO-BULK-' + suffix, customerId: 'CUS-001', customer: '青禾学校',
      name: style.style, styleId: style.id, styleNumber: style.styleNumber, photo: style.photo,
      quoteId: record.id, quoteNumber: record.quoteNumber, status: '已归档', createdAt: date,
      preproductionRoundId: round.id, rounds: [round]
    });
  }
  mergeOriginalDemoStaff(state);
  return state;
}

export function loadState() {
  try {
    const saved = persistedState ? structuredClone(persistedState) : JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (!saved || !Array.isArray(saved.assets)) return initialState();
    const base = initialState();
    if ((saved.demoSeedVersion || 0) < base.demoSeedVersion) {
      const upgraded = upgradeDemoSeed({ ...saved, assets: [...saved.assets] }, base);
      upgraded.assets = [...base.assets.filter(seed => !upgraded.assets.some(asset => asset.category === seed.category && asset.name === seed.name)), ...upgraded.assets].map(asset => ({ active: true, ...asset }));
      upgraded.roles = Array.isArray(saved.roles) ? saved.roles : base.roles;
      upgraded.employees = saved.employees || base.employees;
      upgraded.logs = saved.logs || [];
      upgraded.quotationDraft = normalizeQuotationDraft(upgraded.quotationDraft || base.quotationDraft);
      upgraded.savedQuotationDrafts = (upgraded.savedQuotationDrafts || []).map(normalizeQuotationDraft);
      mergeOriginalDemoStaff(upgraded);
      if (typeof window !== "undefined") saveState(upgraded);
      return upgraded;
    }
    const merged = { ...base, ...saved, roles: Array.isArray(saved.roles) ? saved.roles : base.roles, employees: saved.employees || base.employees, sampleProjects: saved.sampleProjects || base.sampleProjects, productionOrders: saved.productionOrders || base.productionOrders, logs: saved.logs || [], savedQuotationDrafts: saved.savedQuotationDrafts || [] };
    merged.assets = [...base.assets.filter(seed => !saved.assets.some(asset => asset.category === seed.category && asset.name === seed.name)), ...saved.assets].map(asset => ({ active: true, ...asset }));
    if (merged.quotationDraft) merged.quotationDraft = normalizeQuotationDraft(merged.quotationDraft);
    merged.savedQuotationDrafts = merged.savedQuotationDrafts.map(normalizeQuotationDraft);
    const upgraded = upgradeDemoSeed(merged, base);
    if (mergeOriginalDemoStaff(upgraded)) saveState(upgraded);
    return upgraded;
  } catch { return initialState(); }
}

export async function resetToDemoState() {
  const fresh = initialState();
  persistedState = structuredClone(fresh);
  await persistLocalState(persistedState);
  localStorage.removeItem(STORAGE_KEY);
  return structuredClone(fresh);
}

export function upgradeDemoSeed(state, base = initialState()) {
  if ((state.demoSeedVersion || 0) >= base.demoSeedVersion) return state;
  if ((state.demoSeedVersion || 0) >= 4) {
    const customer = state.assets.find(asset => asset.id === 'CUS-001');
    if (customer) {
      const ids = new Set((customer.quotationHistory || []).map(record => record.id));
      customer.quotationHistory = [...(customer.quotationHistory || []), ...base.assets[0].quotationHistory
        .filter(record => record.id.startsWith('QUOTE-DEMO-BULK-') && !ids.has(record.id))];
      const projects = state.sampleProjects || [];
      const projectIds = new Set(projects.map(project => project.id));
      state.sampleProjects = [...projects, ...base.sampleProjects.filter(project =>
        project.id.startsWith('SAMPLE-DEMO-BULK-') && !projectIds.has(project.id))];
    }
    state.demoSeedVersion = base.demoSeedVersion;
    return state;
  }
  const seededQuoteIds = new Set(['QUOTE-SEED-001', ...base.assets.flatMap(asset => asset.quotationHistory || []).map(item => item.id)]);
  for (const baseCustomer of base.assets.filter(asset => asset.category === '客户')) {
    let customer = state.assets.find(asset => asset.category === '客户' && asset.name === baseCustomer.name);
    if (!customer) { customer = structuredClone(baseCustomer); state.assets.push(customer); continue; }
    customer.quotationHistory = [
      ...(customer.quotationHistory || []).filter(item => !seededQuoteIds.has(item.id)),
      ...(baseCustomer.quotationHistory || [])
    ];
    customer.orderIds = [...new Set([...(customer.orderIds || []), ...(baseCustomer.orderIds || [])])];
  }
  const seededStyleNames = new Set(['夏季运动短袖', '秋季运动外套']);
  state.assets = state.assets.filter(asset => !(asset.category === '款式' && seededStyleNames.has(asset.name)));
  state.assets.push(...base.assets.filter(asset => asset.category === '款式'));
  const seededMaterialNames = new Set(['藏青双面布', '速干针织布', '5号尼龙拉链', '涤纶织唛']);
  state.assets = state.assets.filter(asset => !(['面料', '辅料'].includes(asset.category) && seededMaterialNames.has(asset.name)));
  state.assets.push(...base.assets.filter(asset => ['面料', '辅料'].includes(asset.category)));
  state.sampleProjects = [...(state.sampleProjects || []).filter(item => item.id !== 'SAMPLE-2026-018' && !item.id.startsWith('SAMPLE-SEED-')), ...structuredClone(base.sampleProjects)];
  state.productionOrders = [...(state.productionOrders || []).filter(item => item.id !== 'PROD-2026-006' && !item.id.startsWith('PROD-SEED-')), ...structuredClone(base.productionOrders)];
  const purchaseIds = new Set((state.purchases || []).map(item => item.id));
  state.purchases = [...(state.purchases || []), ...structuredClone(base.purchases.filter(item => !purchaseIds.has(item.id)))].map(normalizePurchase);
  state.savedQuotationDrafts = (state.savedQuotationDrafts || []).filter(item => item.id !== 'DRAFT-AOPIN-02');
  state.demoSeedVersion = base.demoSeedVersion;
  return state;
}

export function optionalNumber(value) { return value === '' || value == null ? null : Number.isFinite(Number(value)) ? Number(value) : null; }

export function normalizeQuotationDraft(source = {}) {
  const draft = structuredClone(source);
  if (!Array.isArray(draft.styles) || !draft.styles.length) {
    const { styles, activeStyleId, ...legacyStyle } = draft;
    draft.styles = [{ ...createStyle(), ...legacyStyle, id: activeStyleId || draft.id || id('STYLE') }];
    draft.activeStyleId = draft.styles[0].id;
  } else if (draft.style || draft.colors || draft.lines || draft.photo) {
    const activeId = draft.activeStyleId || 'main-style';
    const alreadyIncludesActive = draft.styles.some(style => style.id === activeId);
    if (!alreadyIncludesActive) {
      const { styles, activeStyleId, customer, contact, contactPhone, quoteOwner, quoteNumber, editQuoteId, status, savedAt, updatedAt, employee, role, ...legacyStyle } = draft;
      draft.styles.unshift({ ...createStyle(), ...legacyStyle, id: activeId });
      draft.activeStyleId = activeId;
    }
  }
  draft.styles = draft.styles.map(style => ({ ...createStyle(), ...style, colors: Array.isArray(style.colors) ? style.colors : [{ name: '', sizes: [] }], lines: Array.isArray(style.lines) ? style.lines : [], fixedCosts: { 工价: '', 管理费: '', ...(style.fixedCosts || {}) } }));
  for (const style of draft.styles) {
    for (const category of ['面料', '辅料', '工艺']) if (!style.lines.some(line => line.category === category)) style.lines.push({ id: id('COST'), category, name: '', unitPrice: null, usage: null });
    style.totalQuantity = optionalNumber(style.totalQuantity);
    for (const line of style.lines) { line.unitPrice = optionalNumber(line.unitPrice); line.usage = optionalNumber(line.usage); }
    for (const color of style.colors) for (const row of color.sizes || []) row.quantity = optionalNumber(row.quantity);
    for (const category of ['工价', '管理费']) style.fixedCosts[category] = optionalNumber(style.fixedCosts[category]);
  }
  draft.activeStyleId ||= draft.styles[0]?.id;
  draft.marginFactor ??= 0.8;
  draft.contact ||= '';
  draft.contactPhone ||= '';
  return draft;
}

export function saveState(state) {
  const snapshot = JSON.parse(JSON.stringify(state));
  return persistLocalState(snapshot).then(() => { persistedState = snapshot; return true; }).catch(error => {
    window.dispatchEvent(new CustomEvent('aopin-save-error', { detail: error }));
    return false;
  });
}
export function newId(prefix) { return id(prefix); }
export function logAction(state, text, object = '') { state.logs.unshift({ id: id('LOG'), at: now(), actor: state.employee || state.activeRole, role: state.activeRole, text, object }); }
export function createQuotationDraft() { return { id: id('DRAFT'), customer: '', contact: '', contactPhone: '', quoteOwner: '', activeStyleId: '', styles: [], marginFactor: 0.8, includesTax: false, includesShipping: false }; }
export function createStyle() { return { id: id('STYLE'), style: '', styleNumber: '', photo: '', quantityMode: 'matrix', colors: [{ name: '', sizes: [] }], lines: ['面料', '辅料', '工艺'].map(category => ({ id: id('COST'), category, name: '', unitPrice: null, usage: null })), fixedCosts: { 工价: null, 管理费: null } }; }
export function quotationTotals(style, marginFactor) {
  const categories = ['面料', '辅料', '工艺'];
  const totals = Object.fromEntries(categories.map(category => [category, 0]));
  for (const line of style.lines || []) totals[line.category] = (totals[line.category] || 0) + Number(((Number(line.unitPrice) || 0) * (Number(line.usage) || 0)).toFixed(2));
  totals['工价'] = Number(style.fixedCosts?.['工价']) || 0; totals['管理费'] = Number(style.fixedCosts?.['管理费']) || 0;
  const cost = Object.values(totals).reduce((sum, value) => sum + value, 0);
  const factor = Number(marginFactor) || 0;
  const quantity = style.quantityMode === 'total' ? Number(style.totalQuantity) || 0 : (style.colors || []).reduce((sum, color) => sum + (color.sizes || []).reduce((rowSum, row) => rowSum + (Number(row.quantity) || 0), 0), 0);
  const unitPrice = factor > 0 ? Number((cost / factor).toFixed(2)) : 0;
  return { totals, cost: Number(cost.toFixed(2)), quantity, unitPrice, grandTotal: Number((unitPrice * quantity).toFixed(2)) };
}
