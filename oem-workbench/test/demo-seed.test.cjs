const test = require('node:test');
const assert = require('node:assert/strict');

test('demo seed keeps multi-style quotations connected to samples and production, with independent purchases', async () => {
  const { initialState, upgradeDemoSeed, loadState, STORAGE_KEY } = await import('../src/quotationStore.js');
  const seeded = initialState();
  const quotes = seeded.assets.filter(asset => asset.category === '客户').flatMap(customer => customer.quotationHistory || []);
  assert.equal(quotes.length, 25);
  assert.ok(quotes.filter(item => !item.id.startsWith('QUOTE-DEMO-BULK-')).every(item => item.styles.length >= 3));

  const activeMultiRoundProject = seeded.sampleProjects.find(project => project.id === 'SAMPLE-SEED-RED');
  assert.equal(activeMultiRoundProject.status, '进行中');
  assert.equal(activeMultiRoundProject.preproductionRoundId, '');
  assert.equal(activeMultiRoundProject.rounds.length, 2);
  assert.ok(activeMultiRoundProject.rounds.every(round => Object.values(round.works).every(work => work.status === '已完成')));
  assert.equal(activeMultiRoundProject.rounds[0].tracking.status, '已反馈');
  assert.equal(activeMultiRoundProject.rounds[1].tracking.status, '待客户确认');

  for (const project of seeded.sampleProjects) {
    const quote = quotes.find(item => item.id === project.quoteId);
    assert.ok(quote, `${project.name} has a source quotation`);
    assert.ok(quote.styles.some(style => style.id === project.styleId));
    assert.ok(project.photo.startsWith('/images/'));
  }
  for (const order of seeded.productionOrders) {
    assert.ok(seeded.sampleProjects.some(project => project.rounds.some(round => `${project.id}:${round.id}` === order.sampleId)));
    assert.ok(quotes.some(item => item.id === order.sourceQuoteId));
  }
  assert.ok(seeded.purchases.every(item => item.lines.length === 1 && !item.orderId));
  assert.equal(seeded.purchases[0].lines[0].legacyWarehouseReceived, 296);
  assert.equal(seeded.purchases[0].lines[0].stocked, null);
  assert.ok(seeded.productionOrders.some(item => item.sourceType === 'order' && item.sourceOrderId));

  const upgraded = upgradeDemoSeed({
    ...seeded, demoSeedVersion: 1,
    assets: [...seeded.assets, { id: 'CUS-CUSTOM', category: '客户', name: '自定义客户', quotationHistory: [] }],
    sampleProjects: [{ id: 'SAMPLE-2026-018', name: '旧预置项目' }, { id: 'CUSTOM-PROJECT', name: '用户项目' }],
    productionOrders: [{ id: 'PROD-2026-006', name: '旧预置订单' }, { id: 'CUSTOM-ORDER', name: '用户订单' }]
  });
  assert.ok(upgraded.assets.some(item => item.name === '自定义客户'));
  assert.ok(upgraded.sampleProjects.some(item => item.id === 'CUSTOM-PROJECT'));
  assert.ok(upgraded.productionOrders.some(item => item.id === 'CUSTOM-ORDER'));
  assert.ok(!upgraded.sampleProjects.some(item => item.id === 'SAMPLE-2026-018'));
  assert.ok(!upgraded.productionOrders.some(item => item.id === 'PROD-2026-006'));

  global.localStorage = { getItem: key => key === STORAGE_KEY ? JSON.stringify({
    ...seeded, demoSeedVersion: 1,
    assets: seeded.assets.filter(item => item.category !== '客户' && item.category !== '款式').concat([{ id: 'CUS-CUSTOM-LOAD', category: '客户', name: '本地自定义客户' }]),
    sampleProjects: [{ id: 'SAMPLE-2026-018', name: '旧预置项目' }, { id: 'CUSTOM-LOAD', name: '本地项目' }],
    productionOrders: [{ id: 'PROD-2026-006', name: '旧预置订单' }, { id: 'CUSTOM-LOAD-ORDER', name: '本地订单' }]
  }) : null };
  const loaded = loadState();
  assert.ok(loaded.assets.some(item => item.name === '本地自定义客户'));
  assert.ok(loaded.sampleProjects.some(item => item.id === 'CUSTOM-LOAD'));
  assert.ok(loaded.productionOrders.some(item => item.id === 'CUSTOM-LOAD-ORDER'));
  assert.equal(loaded.sampleProjects.filter(item => item.id.startsWith('SAMPLE-SEED-')).length, 3);
});
