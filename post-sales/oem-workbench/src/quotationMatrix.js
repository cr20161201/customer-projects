export const quoteSizePresets = [
  { label: '小学校服', range: '110–170', detail: '间隔 10 · 7 个尺码' },
  { label: '中学校服', range: '140–190/5', detail: '间隔 5 · 11 个尺码' },
  { label: '校服全范围', range: '110–190/5', detail: '间隔 5 · 17 个尺码' },
  { label: '成人常规', range: 'XS–3XL', detail: 'XS、S、M、L、XL、2XL、3XL' },
  { label: '成人宽范围', range: 'XS–5XL', detail: 'XS 至 5XL · 9 个尺码' }
];

function newQuoteColor(sizes) { return { name: '', sizes: sizes.map(size => ({size, quantity: null})) }; }
const quoteSizeScale = ['XXXS', 'XXS', 'XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', '4XL', '5XL', '6XL'];

function quoteSizeKey(value) {
  return value.normalize('NFKC').trim().toUpperCase()
    .replace(/^([234])XS$/, (_, count) => 'X'.repeat(Number(count)) + 'S')
    .replace(/^([23])XL$/, (_, count) => 'X'.repeat(Number(count)) + 'L')
    .replace(/^XXXXL$/, '4XL');
}

export function parseQuoteSizes(value) {
  const text = value.normalize('NFKC').trim().replace(/[−‐‑‒﹘]/g, '-');
  if (!text) return [];
  const parts = text.split(/[,、;\s]+/).filter(Boolean);
  const stepMatch = text.match(/^(.*?)\s*\/\s*(5|10)$/);
  const rangeText = stepMatch ? stepMatch[1] : text;
  const range = rangeText.match(/^([^\s,、;-]+)\s*[-–—~～至]\s*([^\s,、;-]+)$/);
  if (range) {
    const [, startText, endText] = range;
    const start = quoteSizeKey(startText);
    const end = quoteSizeKey(endText);
    const startIndex = quoteSizeScale.indexOf(start);
    const endIndex = quoteSizeScale.indexOf(end);
    if (!stepMatch && startIndex >= 0 && endIndex >= startIndex) return quoteSizeScale.slice(startIndex, endIndex + 1);
    if (/^\d{2,3}$/.test(start) && /^\d{2,3}$/.test(end)) {
      const difference = Number(end) - Number(start);
      const step = stepMatch ? Number(stepMatch[2]) : difference % 10 === 0 ? 10 : 5;
      if (difference >= 0 && difference % step === 0 && difference / step < 30) {
        return Array.from({ length: difference / step + 1 }, (_, index) => String(Number(start) + index * step));
      }
    }
    return null;
  }
  if (parts.length > 30 || parts.some(part => part.length > 24 || /[-–—~～]/.test(part))) return null;
  return [...new Set(parts.map(quoteSizeKey).filter(Boolean))];
}

export function existingQuoteSizes(draft) {
  const sizes = new Set((draft.colors || []).flatMap(color => color.sizes
    .map(row => quoteSizeKey(row.size)).filter(Boolean)));
  return [...sizes];
}

export function syncQuoteSizeRows(draft, sizes) {
  for (const color of draft.colors || []) {
    const previous = new Map();
    for (const row of color.sizes) {
      const key = quoteSizeKey(row.size);
      if (!previous.has(key) || previous.get(key) === '') previous.set(key, row.quantity);
      else if (Number.isSafeInteger(Number(row.quantity)) && Number(row.quantity) >= 0) previous.set(key, Number(previous.get(key)) + Number(row.quantity));
    }
    color.sizes = sizes.map(size => ({ size, quantity: previous.get(size) ?? null }));
  }
}

export function updateQuoteColors(previous, names, sizes) {
  const namedColors = previous.filter(color => color.name.trim());
  const unchanged = new Map(namedColors.map(color => [color.name.trim(), color]));
  const removed = namedColors.filter(color => !names.includes(color.name.trim()));
  const renamed = names.length === namedColors.length ? removed : [];
  return names.map(name => ({ ...(unchanged.get(name) || renamed.shift() || newQuoteColor(sizes)), name }));
}

