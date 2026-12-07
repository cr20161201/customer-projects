const test = require('node:test');
const assert = require('node:assert/strict');
test('large image state migrates before legacy removal and survives reload without localStorage writes', async () => {
  let stored;
  let failWrites = false;
  const legacy = new Map();
  const database = { transaction(name, mode) {
    const tx = { objectStore: () => ({
      get() { const request = {}; queueMicrotask(() => { request.result = stored; request.onsuccess(); }); return request; },
      put(snapshot) { queueMicrotask(() => { if (failWrites) { tx.error = new Error('disk full'); tx.onerror(); } else { stored = structuredClone(snapshot); tx.oncomplete(); } }); }
    }) }; return tx;
  } };
  global.indexedDB = { open() { const request = {}; queueMicrotask(() => { request.result = database; request.onsuccess(); }); return request; } };
  global.localStorage = { getItem: key => legacy.get(key) || null, removeItem: key => legacy.delete(key), setItem() { throw new Error('must not write large data into localStorage'); } };
  const { initializeStorage, saveState, loadState, STORAGE_KEY } = await import('../src/quotationStore.js');
  const photo = 'data:image/jpeg;base64,' + 'a'.repeat(6 * 1024 * 1024);
  legacy.set(STORAGE_KEY, JSON.stringify({ assets: [], quotationDraft: { style: '大图片', photo } }));
  failWrites = true;
  await assert.rejects(initializeStorage());
  assert.ok(legacy.has(STORAGE_KEY), 'failed migration preserves original');
  failWrites = false;
  await initializeStorage();
  assert.equal(legacy.has(STORAGE_KEY), false);
  assert.equal(loadState().quotationDraft.styles[0].photo, photo);
  const state = loadState();
  state.quotationDraft.customer = '已保存客户';
  assert.equal(await saveState(state), true);
  await initializeStorage();
  assert.equal(loadState().quotationDraft.customer, '已保存客户');
  assert.equal(loadState().quotationDraft.styles[0].photo, photo);
});
