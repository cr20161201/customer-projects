// Small, framework-independent behavior extracted from quantity / selection / draft patterns.
export function quantityValue(raw) {
  if (raw === '' || raw === null || raw === undefined) return null;
  if (!/^\d+$/.test(String(raw)) || !Number.isSafeInteger(Number(raw))) throw new Error('请输入非负整数，或留空');
  return Number(raw);
}
export function resizeMatrix(model, sizes) {
  return {sizes: [...sizes], colors: model.colors.map(color => ({...color, values: Object.fromEntries(sizes.map(size => [size, color.values[size] ?? null]))}))};
}
export function matrixTotal(model) {
  return model.colors.reduce((sum, color) => sum + model.sizes.reduce((n, size) => n + (quantityValue(color.values[size]) ?? 0), 0), 0);
}
export function filterRecords(records, query) {
  const word = (query.search || '').trim().toLowerCase();
  return records.filter(row => (!word || `${row.name} ${row.code}`.toLowerCase().includes(word)) && (!query.status || row.status === query.status));
}
export function activeAssets(assets, category, query) {
  const word = query.trim().toLowerCase();
  return assets.filter(a => a.active !== false && (!category || a.category === category) && (!word || `${a.name} ${a.code || ''}`.toLowerCase().includes(word)));
}
export function selectionDraft(ids) { return [...new Set(ids)]; }
export function applySelection(ids, options) {
  const valid = new Set(options.map(o => o.id));
  return selectionDraft(ids).filter(id => valid.has(id));
}
