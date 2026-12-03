const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const source = readFileSync(join(__dirname, '../app.js'), 'utf8');
const section = (start, end) => source.slice(source.indexOf(start), source.indexOf(end));
const workflow = { samplePreparationSteps: ['process', 'pattern', 'materials'], state: { orders: [] } };
runInNewContext([
  section('const samplePreparationTasks', 'const schoolSamples'),
  section('function taskCompleted', 'function missingLabels'),
  section('function isSampleStepDone', 'function sampleQuoteOptions'),
  section('function samplePreparationProgress', 'function currentSampleTab'),
  section('function invalidateSampleDependents', 'function requireTaskPrerequisites')
].join('\n'), workflow);

const completed = {
  quote: true, process: true, pattern: true, bom: true, materials: true,
  development: true, sample: true, internal: true, customer: true, final: true
};
const makeSample = tasks => ({ kind: 'sample', tasks, snapshot: {} });

test('quotation unlocks all three parallel steps, and each is required for development', () => {
  const sample = makeSample({});
  for (const step of ['process', 'pattern', 'materials']) {
    assert.equal(workflow.isSampleStepLocked(sample, step), true);
    sample.tasks[step] = true;
    assert.equal(workflow.isSampleStepDone(sample, step), false);
  }
  sample.tasks = { quote: true };
  for (const step of ['process', 'pattern', 'materials']) {
    assert.equal(workflow.isSampleStepLocked(sample, step), false);
  }
  for (const missing of ['process', 'pattern', 'bom', 'materials']) {
    sample.tasks = { ...completed, [missing]: false };
    assert.equal(workflow.isSampleStepLocked(sample, 'development'), true);
    assert.equal(workflow.isSampleStepDone(sample, 'development'), false);
    assert.equal(workflow.isSampleStepLocked(sample, 'sample'), true);
    assert.equal(workflow.canArrangeProduction(sample), false);
  }
});

test('historical pre-production completion does not replace development confirmation', () => {
  const sample = makeSample({ ...completed, development: undefined });
  assert.equal(workflow.isSampleStepLocked(sample, 'development'), false);
  assert.equal(workflow.isSampleStepLocked(sample, 'sample'), true);

  workflow.invalidateSampleDependents(sample, 'development');
  sample.tasks.development = true;
  assert.equal(workflow.isSampleStepLocked(sample, 'sample'), false);
  assert.equal(workflow.taskCompleted(sample, 'sample'), false);
  assert.equal(workflow.canArrangeProduction(sample), false);
});

test('amending BOM reopens the affected stages and preserves the previous snapshot', () => {
  const sample = makeSample({ ...completed });
  const previousSnapshot = sample.snapshot;
  assert.equal(workflow.canArrangeProduction(sample), true);
  workflow.invalidate(sample, 'bom');
  assert.equal(sample.snapshot, previousSnapshot);
  assert.equal(sample.snapshotNeedsReview, true);
  assert.equal(workflow.isSampleStepDone(sample, 'process'), true);
  assert.equal(workflow.isSampleStepDone(sample, 'pattern'), true);
  assert.equal(workflow.isSampleStepLocked(sample, 'development'), true);
  assert.equal(workflow.canArrangeProduction(sample), false);
});

test('a sample starts one initial production order and repeat orders do not reopen its initial action', () => {
  const sample = { ...makeSample({ ...completed }), id: 'sample-1' };
  assert.equal(workflow.canArrangeProduction(sample), true);
  workflow.state.orders = [{ id: 'order-1', kind: 'production', sampleId: sample.id, deliveredAt: '2026-12-01T00:00:00.000Z' }];
  assert.equal(workflow.canArrangeProduction(sample), false);
});

test('sample cards progress through the four named stages in order', () => {
  const sample = makeSample({});
  assert.equal(workflow.currentSampleTab(sample), 'quote');
  sample.tasks.quote = true;
  assert.equal(workflow.currentSampleTab(sample), 'preparation');
  assert.equal(workflow.samplePreparationProgress(sample), 0);
  sample.tasks.process = true;
  assert.equal(workflow.samplePreparationProgress(sample), 1);
  sample.tasks.pattern = true;
  assert.equal(workflow.samplePreparationProgress(sample), 2);
  sample.tasks.bom = true;
  assert.equal(workflow.samplePreparationProgress(sample), 2);
  sample.tasks.materials = true;
  assert.equal(workflow.samplePreparationProgress(sample), 3);
  assert.equal(workflow.currentSampleTab(sample), 'development');
  sample.tasks.development = true;
  assert.equal(workflow.currentSampleTab(sample), 'development');
  sample.developmentRounds = [{ completedAt: '2026-11-30' }, {}];
  assert.equal(workflow.canConvertDevelopmentRound(sample, 0), true);
  assert.equal(workflow.canConvertDevelopmentRound(sample, 1), false);
  sample.tasks.sample = true;
  assert.equal(workflow.currentSampleTab(sample), 'sample');
  assert.equal(workflow.canConvertDevelopmentRound(sample, 0), false);
  assert.match(source, /const sampleTabClasses = \{ quote: 'sample-stage-quote', preparation: 'sample-stage-preparation', development: 'sample-stage-development', sample: 'sample-stage-sample' \}/);
});

test('switching sample rounds saves edits and keeps customer feedback with its round', () => {
  const context = {
    samplePreparationTasks: ['process', 'pattern', 'bom', 'materials'],
    sampleRoundTasks: ['process', 'pattern', 'bom', 'materials', 'development', 'sample', 'internal', 'customer', 'final'],
    structuredClone
  };
  runInNewContext(section('function sampleRoundData(', 'function selectDevelopmentRound('), context);
  const sample = {
    process: 'current', processFiles: [], pattern: '', patternFiles: [], bom: [], bomFiles: [], checks: [],
    customerFeedback: [], tasks: { process: true, pattern: true, bom: false, materials: false },
    developmentRounds: [
      { data: { process: 'round one', processFiles: [], pattern: 'V1', patternFiles: [], bom: [], bomFiles: [], checks: [], customerFeedback: [{ text: '第一轮反馈' }], tasks: { process: true, pattern: true, bom: false, materials: false } } },
      { data: { process: 'round two', processFiles: [], pattern: 'V2', patternFiles: [], bom: [], bomFiles: [], checks: [], customerFeedback: [{ text: '第二轮反馈' }], tasks: { process: true, pattern: false, bom: false, materials: false } } }
    ]
  };

  assert.equal(context.applySampleRoundData(sample, 0), true);
  sample.process = 'round one amended';
  context.syncActiveSampleRound(sample);
  assert.equal(context.applySampleRoundData(sample, 1), true);
  assert.equal(sample.process, 'round two');
  assert.equal(sample.customerFeedback[0].text, '第二轮反馈');
  sample.process = 'round two amended';
  context.syncActiveSampleRound(sample);
  assert.equal(sample.developmentRounds[0].data.process, 'round one amended');
  assert.equal(sample.developmentRounds[1].data.process, 'round two amended');
});

test('repeat order offers a changed-requirements path back to sample development', () => {
  assert.match(source, /name="requirementsChanged" value="yes"/);
  assert.match(source, /发起新一轮样衣开发/);
  assert.match(source, /已返回原打样项目，请维护并确认新一轮样衣资料/);
});

test('operation permissions follow the configured role, separate from the role title', () => {
  const context = {
    state: { activeRole: '预置岗位 A' },
    rolePermissions: { '预置岗位 A': ['purchase-create', 'task-process'], '预置岗位 B': [] },
    isSuperAdministrator: () => false,
    TASKS: [{ key: 'process', role: '设计师' }]
  };
  runInNewContext(section('function hasRolePermission(', 'function staffAdministrators('), context);

  assert.equal(context.canPerformOrderAction('new', { dataset: {} }), false);
  assert.equal(context.hasRolePermission('purchase-create'), true);
  assert.equal(context.canPerformOrderAction('task', { dataset: { key: 'process' } }), true);
  context.state.activeRole = '预置岗位 B';
  assert.equal(context.hasRolePermission('purchase-create'), false);
  context.isSuperAdministrator = () => true;
  assert.equal(context.canPerformOrderAction('repeat-order', { dataset: {} }), true);
});

test('sample production documents use customer-facing names without describing a complete BOM', () => {
  assert.match(source, /const sampleStepLabels = \{ quote: '报价', process: '工艺文件', pattern: '版型文件', materials: '物料清单'/);
  assert.match(source, /aria-label="物料清单"/);
  assert.doesNotMatch(source, /面辅料 BOM|上传 BOM 明细|BOM 已确认/);
  assert.match(source, /理单员: '客户指定经办人'/);
});

test('permissions are granted per role independently of the role name, with super-admin override', () => {
  const context = {
    state: { activeRole: '包装岗位' },
    rolePermissions: { 包装岗位: ['purchase-create', 'task-process'], 设计师: ['task-process'] },
    isSuperAdministrator: () => false,
    TASKS: [{ key: 'process', role: '设计师' }]
  };
  runInNewContext(section('function hasRolePermission(', 'function staffAdministrators('), context);

  assert.equal(context.canPerformOrderAction('new', { dataset: {} }), false);
  assert.equal(context.hasRolePermission('purchase-create'), true);
  assert.equal(context.canPerformOrderAction('task', { dataset: { key: 'process' } }), true);
  context.state.activeRole = '设计师';
  assert.equal(context.hasRolePermission('purchase-create'), false);
  context.isSuperAdministrator = () => true;
  assert.equal(context.canPerformOrderAction('repeat-order', { dataset: {} }), true);
});

test('cleanup removes only the old gallery completion marker and keeps linked or recorded projects', () => {
  const example = (id, overrides = {}) => ({
    id, kind: 'sample', galleryPosition: 5, cover: 'red-white.png',
    tasks: { sample: true }, madeAt: '2026-11-26', records: [], events: [], ...overrides
  });
  const stale = example('stale');
  const linked = example('linked');
  const recorded = example('recorded', { records: [{ type: '产前样制作完成' }] });
  const real = example('real', { galleryPosition: undefined });
  const testExample = example('TEST-SY-01', {
    tasks: { ...completed, development: undefined },
    records: [{ id: 'test-record-01', employee: '测试员工' }]
  });
  const state = { orders: [stale, linked, recorded, real, { kind: 'production', sampleId: 'linked' }, testExample] };
  const context = {
    state, save: () => true, legacyDemoCompletedPositions: [5],
    taskCompleted: workflow.taskCompleted, samplePreparationTasks: ['process', 'pattern', 'bom', 'materials'],
    schoolSamples: Array(5), extraSchoolSamples: [{ cover: 'red-white.png' }]
  };
  runInNewContext(section('function legacyDemoCompletionOnly', 'function tasksFor'), context);
  context.repairLegacyDemoStages();
  const [cleaned, ...kept] = context.state.orders;
  assert.equal(cleaned.id, stale.id);
  assert.equal(cleaned.tasks.sample, undefined);
  assert.equal(cleaned.madeAt, undefined);
  assert.deepEqual(kept.slice(0, -1), state.orders.slice(1, -1));
  assert.equal(workflow.canArrangeProduction({ ...kept.at(-1), snapshot: {} }), true);
  const cleanedState = context.state;
  context.repairLegacyDemoStages();
  assert.equal(context.state, cleanedState);
});
