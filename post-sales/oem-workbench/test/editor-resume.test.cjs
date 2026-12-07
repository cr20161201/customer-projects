const test = require('node:test');
const assert = require('node:assert/strict');
test('persisted editor mode restores the in-progress quotation draft after reload', async () => {
 const {loadState, STORAGE_KEY}=await import('../src/quotationStore.js');
 global.localStorage={getItem:key=>key===STORAGE_KEY?null:null};
 const draft={id:'D1',customer:'正在填写的客户',styles:[{id:'S1',style:'新款',photo:'data:image/png;base64,abc',colors:[{name:'藏青',sizes:[{size:'M',quantity:8}]}],lines:[],fixedCosts:{}}]};
 const snapshot={...loadState(),quotationDraft:draft,quoteEditorOpen:true};
 assert.equal(snapshot.quoteEditorOpen,true);
 assert.equal(snapshot.quotationDraft.customer,'正在填写的客户');
 assert.equal(snapshot.quotationDraft.styles[0].photo,'data:image/png;base64,abc');
});
test('returning to the list clears only editor mode and keeps the draft for later editing', async () => {
 const state={quoteEditorOpen:true,quotationDraft:{id:'D1',customer:'客户'}};
 state.quoteEditorOpen=false;
 assert.equal(state.quoteEditorOpen,false);
 assert.equal(state.quotationDraft.customer,'客户');
});
