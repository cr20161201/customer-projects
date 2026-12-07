const test = require('node:test');
const assert = require('node:assert/strict');
test('original size ranges generate ordered rows and reject backwards ranges', async () => {
 const {parseQuoteSizes} = await import('../src/quotationMatrix.js');
 assert.deepEqual(parseQuoteSizes('xs-xxl'), ['XS','S','M','L','XL','XXL']);
 assert.deepEqual(parseQuoteSizes('xs−xxl'), ['XS','S','M','L','XL','XXL']);
 assert.deepEqual(parseQuoteSizes('XS–XXL'), ['XS','S','M','L','XL','XXL']);
 assert.deepEqual(parseQuoteSizes('110-150'), ['110','120','130','140','150']);
 assert.deepEqual(parseQuoteSizes('S、M、L、M'), ['S','M','L']);
 assert.equal(parseQuoteSizes('XXL–XS'), null);
});
test('matrix changes preserve quantities for existing colors and sizes, including renaming', async () => {
 const {updateQuoteColors,syncQuoteSizeRows} = await import('../src/quotationMatrix.js');
 const draft={colors:[{name:'红色',sizes:[{size:'S',quantity:10},{size:'M',quantity:20}]}]};
 draft.colors=updateQuoteColors(draft.colors,['红色','蓝色'],['S','M','L']);
 syncQuoteSizeRows(draft,['S','M','L']);
 assert.deepEqual(draft.colors[0].sizes.map(r=>r.quantity),[10,20,null]);
 assert.deepEqual(draft.colors[1].sizes.map(r=>r.quantity),[null,null,null]);
 draft.colors=updateQuoteColors(draft.colors,['藏青','蓝色'],['S','M','L']);
 assert.equal(draft.colors[0].sizes[0].quantity,10);
});
test('new and migrated numeric fields stay empty or numeric, preserving zero', async () => {
 const {createStyle,normalizeQuotationDraft} = await import('../src/quotationStore.js');
 assert.equal(createStyle().lines[0].unitPrice,null);
 assert.deepEqual(createStyle().lines.map(line => line.category), ['面料','辅料','工艺']);
 const draft=normalizeQuotationDraft({styles:[{id:'S1',lines:[{unitPrice:'',usage:'0'}],fixedCosts:{工价:'12.5',管理费:''},colors:[{name:'白色',sizes:[{size:'S',quantity:'3'}]}]}]});
 assert.equal(draft.styles[0].lines[0].unitPrice,null);
 assert.equal(draft.styles[0].lines[0].usage,0);
 assert.equal(draft.styles[0].fixedCosts.工价,12.5);
 assert.equal(draft.styles[0].fixedCosts.管理费,null);
 assert.equal(draft.styles[0].colors[0].sizes[0].quantity,3);
});

test('legacy duplicate size rows merge quantities without a missing helper', async () => {
 const {syncQuoteSizeRows}=await import('../src/quotationMatrix.js');
 const draft={colors:[{name:'蓝色',sizes:[{size:'xs',quantity:2},{size:'XS',quantity:3}]}]};
 syncQuoteSizeRows(draft,['XS','S']);
 assert.deepEqual(draft.colors[0].sizes,[{size:'XS',quantity:5},{size:'S',quantity:null}]);
});

test('school presets keep explicit five-centimetre steps and adult presets cover intended ranges', async () => {
 const {parseQuoteSizes, quoteSizePresets, syncQuoteSizeRows} = await import('../src/quotationMatrix.js');
 assert.deepEqual(quoteSizePresets.map(preset => parseQuoteSizes(preset.range).length), [7,11,17,7,9]);
 assert.deepEqual(parseQuoteSizes('140–150/5'), ['140','145','150']);
 assert.equal(parseQuoteSizes('190–140/5'), null);
 const style={colors:[{name:'蓝色',sizes:[{size:'140',quantity:20},{size:'150',quantity:30}]}]};
 syncQuoteSizeRows(style,parseQuoteSizes(quoteSizePresets[1].range));
 assert.deepEqual(style.colors[0].sizes.slice(0,3),[{size:'140',quantity:20},{size:'145',quantity:null},{size:'150',quantity:30}]);
});
