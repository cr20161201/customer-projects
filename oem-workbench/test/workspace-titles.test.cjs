const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { test } = require('node:test');
const { runInNewContext } = require('node:vm');

const source = readFileSync(join(__dirname, '../app.js'), 'utf8');

function renderer(start, end) {
  return source.slice(source.indexOf(start), source.indexOf(end));
}

function renderQuotationPage(tab, canAccess) {
  const app = { innerHTML: '', querySelector: () => null };
  const context = {
    app,
    state: { assets: [] },
    workspaceActions: { replaceChildren() {} },
    canUseQuotationCalculator: () => canAccess,
    renderPagedList() {},
    document: { querySelector: () => ({}) },
    alertMarkup: message => message,
    e: String
  };
  runInNewContext(
    renderer('function renderQuotationAccess(', 'function applySchoolPhotos(')
      + renderer('function renderQuotationManagement(', 'function openQuotationDraft('),
    context
  );
  context.renderQuotationManagement(tab);
  return app.innerHTML;
}

for (const [tab, label] of [['singles', '单品报价明细'], ['batches', '汇总报价单']]) {
  test(`${label} keeps the page title visually hidden`, () => {
    const markup = renderQuotationPage(tab, true);
    assert.match(markup, /^<section[^>]*>\s*<h1 class="sr-only">报价单<\/h1>\s*<nav/);
    assert.match(markup, new RegExp(`aria-current="page">${label}<\/a>`));
    assert.equal((markup.match(/<h1\b/g) || []).length, 1);
  });
}

test('quotation access notice also keeps the page title visually hidden', () => {
  const markup = renderQuotationPage('singles', false);
  assert.match(markup, /<h1 id="quote-access-title" class="sr-only">报价单<\/h1>/);
  assert.match(markup, /请先选择当前员工/);
});
