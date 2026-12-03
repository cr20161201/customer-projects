const STORAGE_KEY = 'aopin-order-workbench-v2';

const readState = () => {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; }
};

const makeId = prefix => `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export function loadQuotationDraft() {
  const state = readState();
  const draft = state.quotationDraft || {};
  const main = {
    id: draft.activeStyleId || 'main-style',
    style: draft.style || '',
    photo: draft.photo || '',
    styleNumber: draft.styleNumber || '',
    totalQuantity: draft.totalQuantity || '',
    unitCost: draft.unitCost || ''
  };
  const styles = Array.isArray(draft.styles) ? draft.styles.filter(item => item?.id !== main.id) : [];
  return {
    ...draft,
    customer: draft.customer || '', contact: draft.contact || '', contactPhone: draft.contactPhone || '',
    marginFactor: draft.marginFactor ?? 0.8,
    totalQuantity: draft.totalQuantity || '', unitCost: draft.unitCost || '',
    activeStyleId: main.id, styles: [main, ...styles]
  };
}

export function saveQuotationDraft(draft) {
  const state = readState();
  state.quotationDraft = draft;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function addBlankStyle(draft) {
  const style = { id: makeId('style'), style: '', photo: '', styleNumber: '' };
  draft.styles.push(style); draft.activeStyleId = style.id; saveQuotationDraft(draft); return style;
}

export function addImportedStyle(draft, style) {
  const next = { id: makeId('style'), style: style.name || '', photo: style.photo || '', styleNumber: '' };
  draft.styles.push(next); saveQuotationDraft(draft); return next;
}

export function setQuotationStatus(draft, status) { draft.status = status; draft.updatedAt = new Date().toISOString(); saveQuotationDraft(draft); }
