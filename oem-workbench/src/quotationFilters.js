export function quotationLink(quote, state) {
  const orders = (state.orders || []).filter(order => quote.id && order.linkedQuote?.quoteId === quote.id);
  if (orders.some(order => order.kind === 'production') || (state.productionOrders || []).some(order => quote.id && (order.quoteId === quote.id || order.sourceQuoteId === quote.id || order.lines?.some(line => line.quoteId === quote.id)))) return 'production';
  if (orders.length || (state.sampleProjects || []).some(project => quote.id && project.quoteId === quote.id)) return 'sample';
  return 'none';
}
export function matchesQuotation(row, filters, state, now = Date.now()) {
  const quote = row.quote || row.saved;
  const styles = quote.styles || [];
  const terms = [row.customer, quote.style, quote.styleNumber, quote.quoteNumber, ...styles.flatMap(style => [style.style, style.styleNumber])];
  const status = row.type === 'draft' ? 'draft' : quote.status || 'quoting';
  const updated = new Date(quote.updatedAt || quote.savedAt || 0).getTime();
  return terms.filter(Boolean).join(' ').toLowerCase().includes((filters.search || '').trim().toLowerCase())
    && (filters.status === 'all' || filters.status === status)
    && (filters.link === 'all' || filters.link === quotationLink(quote, state))
    && (filters.updated === 'all' || (Number.isFinite(updated) && now - updated <= Number(filters.updated) * 86400000));
}
