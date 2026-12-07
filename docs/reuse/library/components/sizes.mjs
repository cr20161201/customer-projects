// Adapted from oem-workbench/src/quotationMatrix.js, 2026-12-07.
// Customer size presets deliberately excluded.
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

