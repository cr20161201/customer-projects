const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');

test('quotation cards and detail expose style imagery and complete customer preview', () => {
  const source = readFileSync(new URL('../src/main.js', `file://${__filename}`), 'utf8');
  assert.match(source, /class="quote-collage-cell"[\s\S]*?v-if="style\.photo"[\s\S]*?:src="style\.photo"/);
  assert.match(source, /quoteStylePreviewUrls = ref\(\[\]\)/);
  assert.match(source, /const openQuoteDetail = async quote =>/);
  assert.match(source, /class="quote-detail-previews"/);
  assert.match(source, /class="quote-detail-style-preview"/);
  assert.match(source, /modal-class="workbench-modal quote-output-modal"/);
  assert.match(source, /openQuoteOutput\('print'\)/);
  assert.match(source, /openQuoteOutput\('download'\)/);
  assert.doesNotMatch(source, /class="quote-detail-output"/);
});
