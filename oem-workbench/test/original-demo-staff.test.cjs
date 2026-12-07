const test = require('node:test');
const assert = require('node:assert/strict');

let store;
test.before(async () => { store = await import('../src/quotationStore.js'); });

test('demo state includes original roles, assignments and shared staff memberships', () => {
  const state = store.initialState();
  assert.equal(state.roles.length, 18);
  assert.equal(state.roles.find(role => role.name === '主管').group, '管理层');
  assert.equal(state.roles.find(role => role.name === '业务员').group, '客户跟进');
  assert.deepEqual(state.employees.find(employee => employee.name === '姐姐').roles, ['主管', '采购负责人']);
  assert.deepEqual(state.employees.find(employee => employee.name === '妮妮').roles, ['老板娘', '财务']);
  assert.deepEqual(state.roles.find(role => role.name === '裁床').permissions, []);
});

test('merging original staff fills existing system and preserves custom roles, people and permissions', () => {
  const state = {
    roles: [{ name: '老板', group: '自定义管理组', permissions: ['custom-permission'] }, { name: '新岗位', group: '自定义组', permissions: ['custom'] }],
    employees: [{ id: 'EMP-KEEP', name: '林总', roles: ['自定义岗位'] }, { id: 'EMP-CUSTOM', name: '自定义员工', roles: ['新岗位'] }]
  };
  assert.equal(store.mergeOriginalDemoStaff(state), true);
  assert.equal(state.roles.length, 19);
  assert.equal(state.roles.find(role => role.name === '老板').group, '自定义管理组');
  assert.deepEqual(state.roles.find(role => role.name === '老板').permissions, ['custom-permission']);
  assert.ok(state.employees.find(employee => employee.name === '林总').roles.includes('老板'));
  assert.deepEqual(state.employees.find(employee => employee.name === '自定义员工').roles, ['新岗位']);
  assert.equal(store.mergeOriginalDemoStaff(state), false);
});
