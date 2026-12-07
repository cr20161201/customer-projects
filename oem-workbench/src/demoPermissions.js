export const permissionGroups = {
  报价: { 'quote.view':'查看客户版', 'quote.output':'打印及下载', 'quote.cost':'查看内部成本', 'quote.edit':'编辑报价', 'quote.confirm':'登记客户接受', 'quote.void':'作废报价' },
  打样: { 'sample.view':'查看打样项目', 'sample.create':'创建项目及轮次', 'sample.craft':'保存工艺', 'sample.pattern':'保存版型', 'sample.materials':'保存物料', 'sample.sample':'保存样衣结果', 'sample.archive':'标记产前样', 'library.view':'查看样衣', 'library.track':'登记寄样反馈' },
  采购: { 'purchase.view':'查看采购单', 'purchase.edit':'创建及编辑采购单', 'purchase.money':'查看采购金额', 'purchase.price':'填写采购金额', 'purchase.received':'登记实收', 'purchase.stocked':'登记入库', 'purchase.advance':'推进采购状态' },
  大货: { 'order.view':'查看大货订单', 'order.create':'首次建单', 'order.repeat':'发起返单', 'order.produce':'标记生产完成', 'order.ship':'标记发货完成' },
  资料: { 'asset.view':'查看资料', 'asset.edit':'新增及编辑资料', 'asset.toggle':'启用及停用资料' },
  设置: { 'role.manage':'管理角色', 'employee.manage':'管理员工' }
};
export const permissionLabels = Object.assign({}, ...Object.values(permissionGroups));
const defaults = {
  主管: ['quote.view','quote.cost','quote.edit','quote.output','sample.view','library.view','purchase.view','order.view','asset.view'],
  业务员: ['quote.view','quote.output','sample.view','sample.create','library.view','library.track','order.view','order.repeat','order.produce','order.ship','asset.view'],
  理单员: ['quote.view','sample.view','library.view','order.view','order.create','asset.view'],
  设计师: ['sample.view','sample.craft','library.view'],
  版师: ['sample.view','sample.pattern','library.view'],
  样衣负责人: ['sample.view','sample.sample','library.view'],
  采购负责人: ['sample.view','purchase.view','purchase.edit','purchase.money','purchase.price','purchase.advance','asset.view','asset.edit'],
  仓库收货: ['purchase.view','purchase.received'],
  质检员: ['order.view'],
  交付经办: ['order.view'],
  财务: ['quote.view','purchase.view','purchase.money','order.view']
};
export function roleGrants(role) {
  if (['老板','老板娘'].includes(role.name)) return Object.keys(permissionLabels);
  const grants = role.grants ?? defaults[role.name] ?? [];
  return grants.filter(key => key in permissionLabels);
}
export function employeeGrants(state, roles) {
  return [...new Set(state.roles.filter(role => roles.includes(role.name)).flatMap(roleGrants))];
}
export function can(state, permission) {
  const employee = state.employees.find(item => item.id === state.demoEmployeeId)
    || state.employees.find(item => item.name === state.employee && item.roles.includes(state.activeRole));
  return employeeGrants(state, employee?.roles || [state.activeRole || '老板']).includes(permission);
}
