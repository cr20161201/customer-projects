const test = require('node:test');
const assert = require('node:assert/strict');

let model;
test.before(async () => { model = await import('../src/sampleProjectModel.js'); });

const makeRound = () => model.createSampleRound(1, null, prefix => `${prefix}-1`);

test('a project starts with one independent round and work for all four crafts', () => {
  const project = model.createSampleProject({ name: '夹克', customer: '客户甲', id: 'S-1', idFactory: prefix => `${prefix}-1` });
  assert.equal(project.rounds.length, 1);
  assert.deepEqual(Object.keys(project.rounds[0].works), ['craft', 'pattern', 'materials', 'sample']);
  assert.equal(project.status, '进行中');
});

test('round progress requires each of the four work items', () => {
  const round = makeRound();
  round.works.craft.status = '已完成';
  round.works.pattern.status = '已完成';
  round.works.materials.status = '已完成';
  assert.deepEqual(model.roundProgress(round), { completed: 3, total: 4, ready: false });
  round.works.sample.status = '已完成';
  assert.equal(model.roundProgress(round).ready, true);
});

test('sample project detail template exposes roundProgress for the round tabs', () => {
  const source = require('node:fs').readFileSync(require('node:path').join(__dirname, '../src/SampleProjectsModule.js'), 'utf8');
  assert.match(source, /roundProgress, progressLabel, workList/);
  assert.match(source, /roundProgress\(round\)\.completed/);
});

test('preproduction selection ends the project and cannot be repeated', () => {
  const round = makeRound();
  Object.values(round.works).forEach(work => { work.status = '已完成'; });
  const project = { id: 'S-1', status: '进行中', rounds: [round] };
  assert.equal(model.markPreproductionSample(project, round.id, '2026-12-04T00:00:00.000Z').ok, true);
  assert.equal(project.status, '已归档');
  assert.equal(project.preproductionRoundId, round.id);
  assert.equal(model.markPreproductionSample(project, round.id).ok, false);
});

test('copying round preparation data creates independent work and clears sample output', () => {
  const original = makeRound();
  original.works.craft.content = '一轮工艺';
  original.works.craft.attachments = [{ name: '工艺.pdf', data: 'data' }];
  original.works.craft.status = '已完成';
  original.works.sample.content = '一轮样衣';
  original.works.sample.status = '已完成';
  const next = model.createSampleRound(2, original, prefix => `${prefix}-2`);
  assert.equal(next.works.craft.content, '一轮工艺');
  assert.equal(next.works.craft.status, '待处理');
  assert.notEqual(next.works.craft.attachments, original.works.craft.attachments);
  assert.equal(next.works.sample.content, '');
  assert.equal(next.works.sample.status, '待处理');
});

test('legacy feedback rounds become sample records without fabricating other craft completion', () => {
  const project = model.normalizeSampleProject({ id: 'OLD', name: '旧项目', status: '打样中', rounds: [{ id: 'R1', name: '第1轮', status: '待客户反馈' }] });
  const round = project.rounds[0];
  assert.equal(round.works.sample.status, '已完成');
  assert.equal(round.tracking.status, '待客户确认');
  assert.equal(round.works.craft.status, '待处理');
  assert.ok(model.sampleRecord(project, round));
});
