export function assetId(state, category, name) {
  const matches = state.assets.filter(asset => asset.category === category && asset.name === name);
  return matches.length === 1 ? matches[0].id : '';
}

export function belongsTo(record, asset, field) {
  return record[field + 'Id'] ? record[field + 'Id'] === asset.id : record[field] === asset.name;
}

export function backfillAssetRelations(state) {
  let changed = false;
  const bind = (record, category, field) => {
    if (record[field + 'Id']) return;
    const id = assetId(state, category, record[field]);
    if (id) { record[field + 'Id'] = id; changed = true; }
  };
  for (const asset of state.assets) {
    if (asset.category === '客户') {
      for (const quote of asset.quotationHistory || []) {
        if (!quote.customerId) { quote.customerId = asset.id; changed = true; }
      }
    }
    if (['面料', '辅料'].includes(asset.category)) bind(asset, '供应商', 'supplier');
  }
  for (const project of state.sampleProjects || []) bind(project, '客户', 'customer');
  for (const order of state.productionOrders || []) bind(order, '客户', 'customer');
  for (const purchase of state.purchases || []) bind(purchase, '供应商', 'supplier');
  return changed;
}
