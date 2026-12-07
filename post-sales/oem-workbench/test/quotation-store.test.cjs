const test = require('node:test');
const assert = require('node:assert/strict');

test('quotation totals follow unit price x usage, fixed costs and quote factor', async () => {
  const { quotationTotals } = await import('../src/quotationStore.js');
  const totals = quotationTotals({
    quantityMode: 'matrix',
    colors: [{ name: '藏青', sizes: [{ size: 'S', quantity: 2 }, { size: 'M', quantity: 3 }] }],
    lines: [{ category: '面料', unitPrice: 20, usage: 0.5 }, { category: '工艺', unitPrice: 4, usage: 1 }],
    fixedCosts: { 工价: 8, 管理费: 2 }
  }, 0.8);
  assert.equal(totals.cost, 24);
  assert.equal(totals.quantity, 5);
  assert.equal(totals.unitPrice, 30);
  assert.equal(totals.grandTotal, 150);
});

test('legacy single-style drafts migrate into the active style without dropping quote fields', async () => {
  const { normalizeQuotationDraft } = await import('../src/quotationStore.js');
  const migrated = normalizeQuotationDraft({
    id: 'legacy-draft', customer: '青禾学校', style: '短袖', photo: 'data:image/png;base64,x',
    marginFactor: 0.8, lines: [{ id: 'line-1', category: '面料', name: '针织布', unitPrice: 20, usage: 0.5 }],
    colors: [{ name: '白色', sizes: [{ size: 'M', quantity: 100 }] }]
  });
  assert.equal(migrated.customer, '青禾学校');
  assert.equal(migrated.styles.length, 1);
  assert.equal(migrated.styles[0].style, '短袖');
  assert.equal(migrated.styles[0].photo, 'data:image/png;base64,x');
  assert.equal(migrated.styles[0].colors[0].sizes[0].quantity, 100);
  assert.equal(migrated.styles[0].lines[0].name, '针织布');
});

test('existing local demo state gets missing prototype collections without losing assets', async () => {
  const { loadState, STORAGE_KEY } = await import('../src/quotationStore.js');
  global.localStorage = { getItem: key => key === STORAGE_KEY ? JSON.stringify({ version: 3, assets: [{ id: 'custom', category: '客户', name: '已有客户' }], orders: [] }) : null };
  const state = loadState();
  assert.ok(state.assets.some(asset => asset.name === '已有客户'));
  assert.ok(state.assets.some(asset => asset.category === '面料'));
  assert.ok(Array.isArray(state.roles));
  assert.ok(Array.isArray(state.savedQuotationDrafts));
});
