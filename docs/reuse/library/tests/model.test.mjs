import test from 'node:test';
import assert from 'node:assert/strict';
import {quantityValue,resizeMatrix,matrixTotal,filterRecords,activeAssets,selectionDraft,applySelection} from '../components/model.mjs';
import {parseQuoteSizes} from '../components/sizes.mjs';
test('blank and explicit zero remain distinct; invalid/unsafe quantity is rejected',()=>{
 assert.equal(quantityValue(''),null);assert.equal(quantityValue('0'),0);assert.equal(quantityValue('12'),12);
 for(const v of ['-1','1.5','1e3','Infinity','9007199254740992'])assert.throws(()=>quantityValue(v));
});
test('size parsing supports normalization and rejects backwards/oversized ranges',()=>{
 assert.deepEqual(parseQuoteSizes('xs-xl'),['XS','S','M','L','XL']);assert.deepEqual(parseQuoteSizes('110-130'),['110','120','130']);assert.equal(parseQuoteSizes('XL-S'),null);assert.equal(parseQuoteSizes('110-990/5'),null);
});
test('size changes preserve retained zero/value, initialize new cells, and leave input untouched',()=>{
 const original={sizes:['S','M'],colors:[{id:'c1',name:'藏青',values:{S:0,M:12}}]};const before=structuredClone(original);
 const next=resizeMatrix(original,['S','L']);assert.deepEqual(next.colors[0].values,{S:0,L:null});assert.deepEqual(original,before);next.colors[0].name='靛蓝';assert.equal(original.colors[0].name,'藏青');
});
test('totals use active grid sizes and preserve data semantics',()=>{
 const data={sizes:['S','M'],colors:[{id:'1',name:'a',values:{S:0,M:null,OLD:999}},{id:'2',name:'b',values:{S:2,M:3}}]};assert.equal(matrixTotal(data),5);assert.equal(data.colors[0].values.M,null);
});
test('applied filtering combines trim, identifiers and status without mutating records',()=>{
 const rows=[{name:'衬衫',code:'ST-1',status:'进行中'},{name:'夹克',code:'ST-2',status:'已完成'}];assert.deepEqual(filterRecords(rows,{search:' st-2 ',status:'已完成'}),[rows[1]]);assert.equal(filterRecords(rows,{search:'ST-2',status:'进行中'}).length,0);assert.equal(rows.length,2);
});
test('asset candidates preserve duplicate-name identities, exclude disabled/category mismatch',()=>{
 const assets=[{id:'1',name:'棉',code:'001',category:'面料'},{id:'2',name:'棉',code:'002',category:'面料'},{id:'3',name:'棉',code:'003',category:'面料',active:false},{id:'4',name:'棉',category:'辅料'}];assert.deepEqual(activeAssets(assets,'面料','棉').map(a=>a.id),['1','2']);assert.deepEqual(activeAssets(assets,'面料','002').map(a=>a.id),['2']);
});
test('selection draft is isolated; confirm drops stale IDs and duplicates',()=>{
 const applied=['a'];const draft=selectionDraft(applied);draft.push('b');assert.deepEqual(applied,['a']);assert.deepEqual(applySelection(['a','a','gone','b'],[{id:'a'},{id:'b'}]),['a','b']);
});
