const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '../src/main.js'), 'utf8');

function editor(status = 'quoting', editing = true) {
  const original = { id: 'Q1', quoteNumber: 'Q-ORIGINAL', status };
  const state = { assets: [{ category: '客户', name: '原客户', quotationHistory: [original] }, { category: '客户', name: '新客户', quotationHistory: [] }], savedQuotationDrafts: [], quoteEditorOpen: true };
  const quoteDraft = { value: { id: editing ? 'Q1' : 'D1', editQuoteId: editing ? 'Q1' : '', quoteNumber: '', customer: '新客户', marginFactor: 0.8, styles: [{ style: '短袖', lines: [] }] } };
  const errors = [], logs = [];
  const start = source.indexOf('    const submitQuote =');
  const body = source.slice(start, source.indexOf('    const updateQuoteStatus =', start)).trim().replace('const submitQuote =', 'return');
  const submit = new Function('state', 'quoteDraft', 'Message', 'quotationTotals', 'newId', 'quoteTotal', 'clone', 'logAction', 'saveState', 'quoteTab', 'canEditQuote', body)(state, quoteDraft, { error: text => errors.push(text) }, () => ({ quantity: 10, cost: 20 }), () => 'Q-NEW', { value: 250 }, structuredClone, (...args) => logs.push(args), () => {}, { value: 'editor' }, () => true);
  return { state, submit, errors, logs };
}

test('editing updates the original quotation once even when its customer changes, preserving number and status', () => {
  const { state, submit, errors, logs } = editor();
  submit();
  assert.deepEqual(errors, []);
  const quotes = state.assets.flatMap(asset => asset.quotationHistory);
  assert.equal(quotes.length, 1);
  assert.equal(quotes[0].id, 'Q1');
  assert.equal(quotes[0].quoteNumber, 'Q-ORIGINAL');
  assert.equal(quotes[0].status, 'quoting');
  assert.equal(quotes[0].customer, '新客户');
  assert.equal(state.savedQuotationDrafts.length, 0);
  assert.equal(logs[0][1], '保存报价修改');
});

test('saving rejects quotations confirmed or voided since the editor opened', () => {
  for (const status of ['confirmed', 'void']) {
    const { state, submit, errors } = editor(status);
    submit();
    assert.equal(errors.length, 1);
    assert.equal(state.assets[0].quotationHistory[0].status, status);
    assert.equal(state.assets[1].quotationHistory.length, 0);
  }
});

test('new draft submission still creates a quotation', () => {
  const { state, submit, logs } = editor('quoting', false);
  submit();
  assert.equal(state.assets[1].quotationHistory[0].id, 'Q-NEW');
  assert.equal(state.assets[1].quotationHistory[0].status, 'quoting');
  assert.equal(logs[0][1], '提交报价');
});
