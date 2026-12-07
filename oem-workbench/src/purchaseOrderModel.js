export const purchaseStages = ['待采购', '已采购', '已完成'];

export function purchaseDate(value = new Date()) {
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai' }).format(date) : '';
}

export function normalizePurchase(record) {
  if (Array.isArray(record.lines)) return record;
  return {
    id: record.id, supplierId: record.supplierId || '', supplier: record.supplier || '', date: record.createdAt ? purchaseDate(record.createdAt) : '',
    status: record.status || purchaseStages[0], totalAmount: record.totalAmount ?? null,
    note: record.note || '', attachments: record.attachments || [],
    createdAt: record.createdAt, updatedAt: record.updatedAt, completedAt: record.completedAt,
    lines: [{
      id: record.id + '-1', category: record.category || '面料', name: record.itemName || '',
      spec: record.spec || '', unit: record.unit || '', quantity: record.purchaseQuantity ?? null,
      unitPrice: record.unitPrice ?? null, amount: record.amount ?? null, received: null, stocked: null,
      legacyShipped: record.supplierShipped ?? null, legacyWarehouseReceived: record.warehouseReceived ?? null
    }]
  };
}

export function purchaseValidation(order) {
  if (!order.supplier?.trim() || !order.date) return '请选择供应商和采购日期。';
  if (!order.lines.length) return '请至少添加一条物料。';
  const validNumber = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
  if (order.lines.some(line => !line.name?.trim() || !line.unit?.trim() || !validNumber(line.quantity))) {
    return '请填写每条物料的名称、单位和采购数量。';
  }
  const optional = value => value == null || validNumber(value);
  if (!optional(order.totalAmount) || order.lines.some(line => !optional(line.unitPrice) || !optional(line.amount))) {
    return '金额和单价须为非负数。';
  }
  return '';
}
