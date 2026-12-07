export const SAMPLE_WORKS = [
  { key: 'craft', label: '工艺资料', role: '工艺师', fallbackRole: '设计师' },
  { key: 'pattern', label: '版型与尺寸', role: '版师' },
  { key: 'materials', label: '物料清单及附件', role: '采购', fallbackRole: '采购负责人' },
  { key: 'sample', label: '样衣结果', role: '样衣工', fallbackRole: '样衣负责人' }
];

const clone = value => JSON.parse(JSON.stringify(value));

export function createSampleRound(index, sourceRound = null, idFactory = prefix => `${prefix}-${Date.now()}`) {
  const works = Object.fromEntries(SAMPLE_WORKS.map(({ key }) => {
    const source = sourceRound?.works?.[key];
    const copyable = key !== 'sample';
    const record = {
      status: '待处理',
      assignee: '',
      content: copyable ? source?.content || '' : '',
      attachments: copyable ? clone(source?.attachments || []) : [],
      updatedAt: ''
    };
    if (key === 'materials') record.bomItems = copyable ? clone(source?.bomItems || []) : [];
    return [key, record];
  }));
  return {
    id: idFactory('ROUND'),
    name: `第${index}轮`,
    status: '打样中',
    works,
    tracking: null,
    isPreproductionSample: false,
    createdAt: new Date().toISOString()
  };
}

export function createSampleProject({ id, name, customer, createdFrom = 'manual', quoteId = '', quoteNumber = '', styleId = '', styleNumber = '', photo = '', idFactory = prefix => `${prefix}-${Date.now()}` }) {
  const projectId = id || idFactory('SAMPLE');
  return {
    id: projectId,
    name: String(name || '').trim(),
    customer: String(customer || '').trim(),
    photo,
    createdFrom,
    quoteId,
    quoteNumber,
    styleId,
    styleNumber,
    status: '进行中',
    preproductionRoundId: '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    rounds: [createSampleRound(1, null, idFactory)]
  };
}

export function roundProgress(round) {
  const works = SAMPLE_WORKS.map(({ key }) => round.works?.[key]);
  const completed = works.filter(work => work?.status === '已完成').length;
  return { completed, total: SAMPLE_WORKS.length, ready: completed === SAMPLE_WORKS.length };
}

export function projectProgress(project) {
  const rounds = project.rounds || [];
  const workCount = rounds.length * SAMPLE_WORKS.length;
  const completed = rounds.reduce((sum, round) => sum + roundProgress(round).completed, 0);
  return { completed, total: workCount, roundCount: rounds.length, readyRounds: rounds.filter(round => roundProgress(round).ready).length };
}

export function markPreproductionSample(project, roundId, at = new Date().toISOString()) {
  if (project.status === '已归档') return { ok: false, reason: '项目已经归档' };
  const round = project.rounds?.find(item => item.id === roundId);
  if (!round) return { ok: false, reason: '找不到所选轮次' };
  if (!roundProgress(round).ready) return { ok: false, reason: '该轮四项工作尚未全部完成' };
  project.rounds.forEach(item => { item.isPreproductionSample = item.id === roundId; });
  project.preproductionRoundId = roundId;
  project.status = '已归档';
  project.endedAt = at;
  project.updatedAt = at;
  return { ok: true, round };
}

export function sampleRecord(project, round) {
  const work = round.works?.sample;
  if (work?.status !== '已完成') return null;
  const cover = work.attachments?.find(file => file.type?.startsWith('image/'))?.data || '';
  return {
    id: `${project.id}:${round.id}`,
    projectId: project.id,
    projectName: project.name,
    roundId: round.id,
    roundName: round.name,
    name: project.name,
    customer: project.customer,
    cover,
    status: round.tracking?.status || '待寄样',
    location: round.tracking?.location || '',
    isPreproductionSample: round.isPreproductionSample === true,
    completedAt: work.updatedAt || '',
    attachments: clone(work.attachments || [])
  };
}

export function normalizeSampleProject(project, idFactory = prefix => `${prefix}-${Date.now()}`) {
  const rounds = (project.rounds || []).map((round, index) => {
    const fresh = createSampleRound(index + 1, null, idFactory);
    const works = { ...fresh.works, ...(round.works || {}) };
    for (const { key } of SAMPLE_WORKS) works[key] = { ...fresh.works[key], ...(round.works?.[key] || {}) };
    const legacySampleStatus = ['已完成', '已制作', '待寄样', '待客户反馈', '待客户确认', '客户已确认', '已反馈', '无需客户确认', '无需反馈'].includes(round.status);
    if (!round.works?.sample && (round.completedAt || round.madeAt || legacySampleStatus)) {
      works.sample = { ...works.sample, status: '已完成', updatedAt: round.completedAt || round.madeAt || '' };
    }
    const tracking = round.tracking || (legacySampleStatus ? { status: round.status === '待客户反馈' ? '待客户确认' : round.status === '客户已确认' ? '已反馈' : round.status } : null);
    return { ...fresh, ...round, works, tracking, isPreproductionSample: round.isPreproductionSample === true || round.id === project.preproductionRoundId };
  });
  const ended = project.status === '已归档' || project.status === '已结束' || project.status === 'completed' || Boolean(project.preproductionRoundId) || rounds.some(round => round.isPreproductionSample);
  const selectedRound = rounds.find(round => round.isPreproductionSample);
  return { ...project, status: ended ? '已归档' : '进行中', preproductionRoundId: selectedRound?.id || project.preproductionRoundId || '', createdFrom: project.createdFrom || (project.quoteId ? 'quotation' : 'manual'), rounds };
}
