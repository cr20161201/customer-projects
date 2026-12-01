export const QUALITY_ID = 'NODE-05';
export const isQualityNode = (node) => node.id === QUALITY_ID || node.system === 'quality';

export function normalizeWorkflow(data) {
  const normal = data.nodes.filter((node) => !isQualityNode(node)).sort((a, b) => a.order - b.order);
  const nodes = [...normal.map((node, index) => ({ ...node, order: index + 1 })), {
    id: QUALITY_ID, system: 'quality', name: '成品质检', description: '保存质检报告后自动完成',
    role: '质检员', enabled: true, order: normal.length + 1,
  }];
  const orders = data.orders.map((order) => {
    const reports = data.inspections.filter((report) => report.orderId === order.id);
    const report = reports.sort((a, b) => (b.updatedAt || b.date).localeCompare(a.updatedAt || a.date))[0];
    if (!report) return order;
    const existing = order.progress.find((record) => record.nodeId === QUALITY_ID);
    return { ...order, progress: [...order.progress.filter((record) => record.nodeId !== QUALITY_ID), {
      nodeId: QUALITY_ID, node: '成品质检', status: '已完成', operator: report.inspector,
      time: report.updatedAt || existing?.time || `${report.date} 00:00`,
      note: `质检报告已登记 · ${report.result}`, reportId: report.id,
    }] };
  });
  return { ...data, nodes, orders };
}
