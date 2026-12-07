const test = require('node:test');
const assert = require('node:assert/strict');
test('quotation filters use all style identifiers, trim search, and exclude owner', async () => {
  const { matchesQuotation } = await import('../src/quotationFilters.js');
  const row = { type: 'quote', customer: '青禾学校', quote: { id: 'Q1', quoteNumber: 'Q-001', quoteOwner: '林总', styles: [{ style: '运动服', styleNumber: 'STYLE-002' }] } };
  const filters = { status: 'all', link: 'all', updated: 'all' };
  for (const search of ['青禾', '运动服', ' q-001 ', 'style-002']) assert.ok(matchesQuotation(row, { ...filters, search }, {}));
  assert.equal(matchesQuotation(row, { ...filters, search: '林总' }, {}), false);
});
test('association reads legacy orders and new projects, with production taking priority', async () => {
  const { quotationLink } = await import('../src/quotationFilters.js');
  const quote = { id: 'Q1' };
  assert.equal(quotationLink(quote, { orders: [{ linkedQuote: { quoteId: 'Q1' }, kind: 'sample' }] }), 'sample');
  assert.equal(quotationLink(quote, { sampleProjects: [{ quoteId: 'Q1' }], productionOrders: [{ quoteId: 'Q1' }] }), 'production');
  assert.equal(quotationLink(quote, { orders: [{ linkedQuote: { quoteId: 'other' } }] }), 'none');
  assert.equal(quotationLink({}, { sampleProjects: [{ quoteId: '' }] }), 'none');
});
test('status, association and update windows combine and use saved date fallback', async () => {
  const { matchesQuotation } = await import('../src/quotationFilters.js');
  const now = Date.parse('2026-12-04T00:00:00Z');
  const row = { type: 'draft', customer: '客户', saved: { id: 'D1', savedAt: '2026-11-24T00:00:00Z' } };
  const filters = { search: '', status: 'draft', link: 'none', updated: '30' };
  assert.ok(matchesQuotation(row, filters, {}, now));
  assert.equal(matchesQuotation(row, { ...filters, updated: '7' }, {}, now), false);
  assert.equal(matchesQuotation(row, { ...filters, status: 'confirmed' }, {}, now), false);
  assert.equal(matchesQuotation(row, { ...filters, link: 'production' }, {}, now), false);
});
