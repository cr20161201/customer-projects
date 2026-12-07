export const initialMaterials = [
  { id: 'MAT-001', code: 'ZJ-RM-2401', name: '40S精梳棉单面布', category: '单面布', composition: '100%棉', specification: '180g/m² ±5%', width: '185cm', unit: 'kg', color: '本白', status: '启用' },
  { id: 'MAT-002', code: 'ZJ-LW-2406', name: '32S棉氨罗纹', category: '罗纹布', composition: '95%棉 5%氨纶', specification: '260g/m² ±5%', width: '170cm', unit: 'kg', color: '黑色', status: '启用' },
  { id: 'MAT-003', code: 'ZJ-MQ-2410', name: '双面空气层', category: '双面布', composition: '76%棉 18%涤 6%氨纶', specification: '320g/m² ±8%', width: '165cm', unit: 'kg', color: '花灰', status: '启用' },
  { id: 'MAT-004', code: 'ZJ-NL-2412', name: '锦氨涼感布', category: '功能面料', composition: '82%锦纶 18%氨纶', specification: '210g/m² ±5%', width: '155cm', unit: 'kg', color: '雾蓝', status: '停用' },
];

export const initialCustomers = [
  { id: 'CUS-001', code: 'KH-0001', name: '广州辰尚服饰有限公司', contact: '林晓雯', phone: '138 0013 8001', level: 'A', address: '广州市番禺区南村镇', credit: '30天', status: '合作中' },
  { id: 'CUS-002', code: 'KH-0002', name: '东莞市逸动体育用品有限公司', contact: '周海', phone: '139 2222 3108', level: 'A', address: '东莞市虎门镇', credit: '45天', status: '合作中' },
  { id: 'CUS-003', code: 'KH-0003', name: '佛山锦瑟纺织品有限公司', contact: '陈经理', phone: '136 8899 7210', level: 'B', address: '佛山市南海区西樵镇', credit: '现结', status: '合作中' },
];

export const initialSuppliers = [
  { id: 'SUP-001', code: 'GYS-001', name: '佛山恒信棉纱有限公司', type: '纱线', contact: '黄志伟', phone: '137 0288 5512', materials: '32S/40S精梳棉', rating: 'A', status: '合作中' },
  { id: 'SUP-002', code: 'GYS-002', name: '东莞彩韵染料化工有限公司', type: '染化料', contact: '刘文娟', phone: '135 3266 9012', materials: '活性染料、助剂', rating: 'A', status: '合作中' },
  { id: 'SUP-003', code: 'GYS-003', name: '江门星辉包装材料厂', type: '包装', contact: '梁师傅', phone: '133 9201 3880', materials: '纸管、包装袋', rating: 'B', status: '合作中' },
];

export const initialFactories = [
  { id: 'FAC-001', code: 'GC-01', name: '创新精细化工广州一厂', type: '自营工厂', manager: '谭明志', phone: '020-8688 2108', capability: '染色、定型、后整理', capacity: '120吨/日', status: '生产中' },
  { id: 'FAC-002', code: 'GC-02', name: '清远联协针织厂', type: '外协工厂', manager: '赵立军', phone: '0763-331 9088', capability: '织造、剖幅', capacity: '80吨/日', status: '生产中' },
  { id: 'FAC-003', code: 'GC-03', name: '佛山凯盛整理厂', type: '外协工厂', manager: '罗庆丰', phone: '0757-8681 2236', capability: '磨毛、防水整理', capacity: '45吨/日', status: '生产中' },
];

export const initialEmployees = [
  { id: 'EMP-001', code: 'E001', name: '陈建国', department: '管理部', role: '系统管理员', phone: '138 0013 8100', status: '在职' },
  { id: 'EMP-002', code: 'E012', name: '王雅琴', department: '业务部', role: '业务员', phone: '139 2872 6018', status: '在职' },
  { id: 'EMP-003', code: 'E027', name: '刘涛', department: '生产部', role: '生产跟单', phone: '137 1921 8032', status: '在职' },
  { id: 'EMP-004', code: 'E035', name: '苏敏', department: '品质部', role: '质检员', phone: '135 8036 1290', status: '在职' },
  { id: 'EMP-005', code: 'E041', name: '张浩', department: '仓储部', role: '仓管员', phone: '136 0289 2271', status: '在职' },
];

export const initialNodes = [
  { id: 'NODE-01', name: '订单审核', description: '核对客户要求、价格与交期', order: 1, role: '业务员', enabled: true },
  { id: 'NODE-02', name: '原料备料', description: '原料齐套并完成领料', order: 2, role: '仓管员', enabled: true },
  { id: 'NODE-03', name: '染色生产', description: '按色号和工艺卡完成染色', order: 3, role: '生产跟单', enabled: true },
  { id: 'NODE-04', name: '定型整理', description: '完成定型及后整理工艺', order: 4, role: '生产跟单', enabled: true },
  { id: 'NODE-05', name: '成品质检', description: '检验克重、幅宽、色差及外观', order: 5, role: '质检员', enabled: true },
  { id: 'NODE-06', name: '成品入库', description: '称重、打卷、贴标并入库', order: 6, role: '仓管员', enabled: true },
];

export const initialOrders = [
  {
    id: 'ORD-20261018-001', customerId: 'CUS-001', customer: '广州辰尚服饰有限公司', contact: '林晓雯', phone: '138 0013 8001', salesperson: '王雅琴', orderDate: '2026-10-18', deliveryDate: '2026-11-02', factory: '创新精细化工广州一厂', status: '生产中', remark: '大货颜色按已确认色卡，分批色差需控制4级以上。',
    items: [
      { materialId: 'MAT-001', code: 'ZJ-RM-2401', name: '40S精梳棉单面布', color: '藏青', qty: 3200, unit: 'kg', price: 28.5 },
      { materialId: 'MAT-002', code: 'ZJ-LW-2406', name: '32S棉氨罗纹', color: '藏青', qty: 520, unit: 'kg', price: 34.8 },
    ],
    progress: [
      { nodeId: 'NODE-01', node: '订单审核', status: '已完成', time: '2026-10-18 15:32', operator: '王雅琴', note: '合同与色卡已确认' },
      { nodeId: 'NODE-02', node: '原料备料', status: '已完成', time: '2026-10-20 10:18', operator: '张浩', note: '棉纱与氨纶已领料' },
      { nodeId: 'NODE-03', node: '染色生产', status: '进行中', time: '2026-10-26 16:45', operator: '刘涛', note: '已完成 2,100kg，预计明日完成' },
    ],
  },
  {
    id: 'ORD-20261021-002', customerId: 'CUS-002', customer: '东莞市逸动体育用品有限公司', contact: '周海', phone: '139 2222 3108', salesperson: '王雅琴', orderDate: '2026-10-21', deliveryDate: '2026-11-06', factory: '清远联协针织厂', status: '待生产', remark: '优先安排小缸样确认手感。',
    items: [{ materialId: 'MAT-004', code: 'ZJ-NL-2412', name: '锦氨涼感布', color: '冰川灰', qty: 1800, unit: 'kg', price: 46.2 }],
    progress: [{ nodeId: 'NODE-01', node: '订单审核', status: '已完成', time: '2026-10-22 09:21', operator: '王雅琴', note: '客户已回签' }],
  },
  {
    id: 'ORD-20261012-003', customerId: 'CUS-003', customer: '佛山锦瑟纺织品有限公司', contact: '陈经理', phone: '136 8899 7210', salesperson: '李志强', orderDate: '2026-10-12', deliveryDate: '2026-10-28', factory: '创新精细化工广州一厂', status: '已完成', remark: '分三个色号生产。',
    items: [{ materialId: 'MAT-003', code: 'ZJ-MQ-2410', name: '双面空气层', color: '花灰/黑/本白', qty: 2600, unit: 'kg', price: 39.6 }],
    progress: [
      { nodeId: 'NODE-01', node: '订单审核', status: '已完成', time: '2026-10-12 11:10', operator: '李志强', note: '订单已确认' },
      { nodeId: 'NODE-02', node: '原料备料', status: '已完成', time: '2026-10-13 14:30', operator: '张浩', note: '已备料' },
      { nodeId: 'NODE-03', node: '染色生产', status: '已完成', time: '2026-10-19 18:20', operator: '刘涛', note: '三个色号全部完成' },
      { nodeId: 'NODE-04', node: '定型整理', status: '已完成', time: '2026-10-22 17:05', operator: '刘涛', note: '已定型' },
      { nodeId: 'NODE-05', node: '成品质检', status: '已完成', time: '2026-10-24 10:35', operator: '苏敏', note: '抽检合格' },
      { nodeId: 'NODE-06', node: '成品入库', status: '已完成', time: '2026-10-24 16:15', operator: '张浩', note: '已入库 2,608kg' },
    ],
  },
  {
    id: 'ORD-20261025-004', customerId: 'CUS-001', customer: '广州辰尚服饰有限公司', contact: '林晓雯', phone: '138 0013 8001', salesperson: '王雅琴', orderDate: '2026-10-25', deliveryDate: '2026-11-10', factory: '佛山凯盛整理厂', status: '待审核', remark: '需做防水后整理。',
    items: [{ materialId: 'MAT-001', code: 'ZJ-RM-2401', name: '40S精梳棉单面布', color: '芥末绿', qty: 950, unit: 'kg', price: 31.2 }],
    progress: [],
  },
];

export const initialInspections = [
  { id: 'QC-20261024-001', orderId: 'ORD-20261012-003', inspector: '苏敏', date: '2026-10-24', batch: 'A26101203', sampleQty: 12, weight: '321g/m²', width: '165.5cm', colorGrade: '4-5级', appearance: '合格', shrinkage: '2.1%', result: '合格', issues: '无', action: '正常入库', attachment: '3张', remark: '符合客户确认标准。' },
  { id: 'QC-20261026-002', orderId: 'ORD-20261018-001', inspector: '苏敏', date: '2026-10-26', batch: 'A26101801-1', sampleQty: 8, weight: '183g/m²', width: '184cm', colorGrade: '4级', appearance: '轻微折痕', shrinkage: '3.0%', result: '待复检', issues: '2匹布面有轻微折痕', action: '回车重新定型', attachment: '5张', remark: '待整理完成后复检。' },
];

export const initialRoles = [
  { name: '系统管理员', count: 1, description: '拥有所有模块与功能权限', permissions: ['all'] },
  { name: '业务员', count: 2, description: '管理客户、订单及进度查询', permissions: ['orders.view', 'orders.create', 'orders.edit', 'orders.print', 'progress.view', 'master.customer'] },
  { name: '生产跟单', count: 3, description: '查看订单并登记生产进度', permissions: ['orders.view', 'orders.print', 'progress.view', 'progress.edit'] },
  { name: '质检员', count: 2, description: '负责成品质检及质量记录', permissions: ['orders.view', 'progress.view', 'progress.edit', 'quality.view', 'quality.edit'] },
  { name: '仓管员', count: 2, description: '登记备料与成品入库进度', permissions: ['orders.view', 'progress.view', 'progress.edit', 'master.material'] },
];

export const permissionGroups = [
  { group: '订单管理', items: [['orders.view', '查看'], ['orders.create', '新建'], ['orders.edit', '编辑'], ['orders.print', '打印']] },
  { group: '进度管理', items: [['progress.view', '查看'], ['progress.edit', '进度登记'], ['progress.config', '节点配置'], ['progress.share', '分享']] },
  { group: '质检管理', items: [['quality.view', '查看'], ['quality.edit', '质检录入'], ['quality.delete', '删除']] },
  { group: '基础资料', items: [['master.material', '面料'], ['master.customer', '客户'], ['master.supplier', '供应商'], ['master.factory', '工厂']] },
  { group: '组织权限', items: [['system.employee', '员工管理'], ['system.role', '角色权限']] },
];

export const masterConfigs = {
  materials: {
    title: '针织面料管理', subtitle: '维护面料品类、成分与工艺规格', idPrefix: 'MAT-', codePrefix: 'ZJ-',
    columns: [['code', '面料编码'], ['name', '面料名称'], ['category', '品类'], ['composition', '成分'], ['specification', '规格/克重'], ['width', '幅宽'], ['unit', '单位'], ['status', '状态']],
    fields: [['code', '面料编码'], ['name', '面料名称'], ['category', '品类'], ['composition', '成分'], ['specification', '规格/克重'], ['width', '幅宽'], ['unit', '计量单位'], ['color', '默认颜色']],
  },
  customers: {
    title: '客户管理', subtitle: '维护客户档案、联系人与信用信息', idPrefix: 'CUS-', codePrefix: 'KH-',
    columns: [['code', '客户编码'], ['name', '客户名称'], ['contact', '联系人'], ['phone', '联系电话'], ['level', '等级'], ['credit', '账期'], ['status', '状态']],
    fields: [['code', '客户编码'], ['name', '客户名称'], ['contact', '联系人'], ['phone', '联系电话'], ['level', '客户等级'], ['credit', '账期'], ['address', '地址']],
  },
  suppliers: {
    title: '供应商管理', subtitle: '维护原料、染化料与包装供应商', idPrefix: 'SUP-', codePrefix: 'GYS-',
    columns: [['code', '供应商编码'], ['name', '供应商名称'], ['type', '供应类别'], ['contact', '联系人'], ['phone', '联系电话'], ['materials', '供应物料'], ['rating', '评级'], ['status', '状态']],
    fields: [['code', '供应商编码'], ['name', '供应商名称'], ['type', '供应类别'], ['contact', '联系人'], ['phone', '联系电话'], ['materials', '供应物料'], ['rating', '评级']],
  },
  factories: {
    title: '工厂管理', subtitle: '维护自营及外协工厂的产能信息', idPrefix: 'FAC-', codePrefix: 'GC-',
    columns: [['code', '工厂编码'], ['name', '工厂名称'], ['type', '工厂类型'], ['manager', '负责人'], ['phone', '联系电话'], ['capability', '工艺能力'], ['capacity', '日产能'], ['status', '状态']],
    fields: [['code', '工厂编码'], ['name', '工厂名称'], ['type', '工厂类型'], ['manager', '负责人'], ['phone', '联系电话'], ['capability', '工艺能力'], ['capacity', '日产能']],
  },
};
