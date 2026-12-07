// Keep image-bearing business data out of localStorage's small string quota.
const DATABASE = 'aopin-workbench';
const KEY = 'workspace';
let database;
let queue = Promise.resolve();
export async function openLocalPersistence() {
  database = await new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE, 1);
    request.onupgradeneeded = () => request.result.createObjectStore('state');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return new Promise((resolve, reject) => {
    const request = database.transaction('state').objectStore('state').get(KEY);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export function persistLocalState(snapshot) {
  const write = () => new Promise((resolve, reject) => {
    const transaction = database.transaction('state', 'readwrite');
    transaction.objectStore('state').put(snapshot, KEY);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error || new Error('本地保存中断'));
  });
  const result = queue.then(write);
  queue = result.catch(() => {});
  return result;
}
