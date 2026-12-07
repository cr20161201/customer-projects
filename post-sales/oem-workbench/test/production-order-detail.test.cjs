const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
test('standalone bulk orders share detail with customer view and omit old execution controls', () => {
 const main=fs.readFileSync(new URL('../src/main.js', `file://${__filename}`),'utf8');
 const bulk=fs.readFileSync(new URL('../src/BulkOrders.js', `file://${__filename}`),'utf8');
 assert.match(main, /:entry="relatedBulkOrder"/);
 assert.match(bulk, /title="产前样资料"/);
 assert.doesNotMatch(main+bulk, /本单采购明细|productionProgressEditOpen|state\.purchases\.unshift/);
});
