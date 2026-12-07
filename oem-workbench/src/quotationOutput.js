const money = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 0 });
const price = new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function wrap(ctx, value, font, maxWidth) {
  ctx.font = font;
  const lines = [''];
  for (const char of String(value)) {
    const at = lines.length - 1;
    if (ctx.measureText(lines[at] + char).width > maxWidth) lines.push(char);
    else lines[at] += char;
  }
  return lines;
}

function sortedSizes(style) {
  const list = [...new Set((style.colors || []).flatMap(color => (color.sizes || []).map(row => String(row.size || '').trim()).filter(Boolean)))];
  const common = ['XXXS','XXS','XS','S','M','L','XL','XXL','XXXL','4XL','5XL','6XL'];
  return list.sort((a, b) => {
    const ai = common.indexOf(a.toUpperCase()), bi = common.indexOf(b.toUpperCase());
    if (ai >= 0 || bi >= 0) return (ai < 0 ? 100 : ai) - (bi < 0 ? 100 : bi);
    return Number(a) - Number(b) || a.localeCompare(b, 'zh-CN');
  });
}

export async function renderQuotationPng(customer, quote, style, totals) {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const font = '26px "PingFang SC", sans-serif';
  const heading = '600 36px "PingFang SC", sans-serif';
  let image = null;
  if (style.photo) {
    image = new Image(); image.src = style.photo;
    await image.decode().catch(() => {});
    if (!image.naturalWidth) image = null;
  }
  const productX = image ? 320 : 48;
  const nameLines = wrap(ctx, style.style || '款式待填', heading, 852 - productX);
  const details = style.styleNumber ? [['款式编号', style.styleNumber]] : [];
  const detailLines = details.flatMap(([label, value]) => wrap(ctx, `${label}  ${value}`, font, 852 - productX));
  const brand = customer ? `奥拼服饰 × ${customer}` : '奥拼服饰';
  const brandLines = wrap(ctx, brand, font, 480);
  const ruleY = Math.max(quote.quoteNumber ? 140 : 108, 108 + (brandLines.length - 1) * 34);
  const productY = ruleY + 48;
  const productHeight = Math.max(image ? 304 : 0, nameLines.length * 48 + detailLines.length * 38 + 16);
  const colors = (style.colors || []).filter(color => String(color.name || '').trim());
  const sizes = sortedSizes(style);
  const isMatrix = style.quantityMode !== 'total' && colors.length && sizes.length;
  const headers = isMatrix ? ['尺码', ...colors.map(color => color.name.trim())] : ['项目', '内容'];
  const tableWidth = 804;
  const rows = isMatrix ? sizes.map(size => [size, ...colors.map(color => {
    const row = (color.sizes || []).find(item => String(item.size).trim() === size);
    return row?.quantity ? money.format(Number(row.quantity)) : '—';
  })]) : [['报价总件数', `${money.format(totals.quantity)} 件`]];
  const tableFont = '22px "PingFang SC", sans-serif';
  const tableHeading = '600 22px "PingFang SC", sans-serif';
  const tableRows = [];
  let y = productY + productHeight + 24;
  const groups = isMatrix ? Array.from({ length: Math.ceil(colors.length / 5) }, (_, i) => i) : [0];
  for (const group of groups) {
    const start = isMatrix ? group * 5 + 1 : 0;
    const groupHeaders = isMatrix ? [headers[0], ...headers.slice(start, start + 5)] : headers;
    const groupRows = isMatrix ? rows.map(row => [row[0], ...row.slice(start, start + 5)]) : rows;
    const block = [{ values: groupHeaders, emphasis: true }, ...groupRows.map(values => ({ values }))];
    if (isMatrix && group === groups.length - 1) block.push({ values: ['合计', `${money.format(totals.quantity)} 件`], emphasis: true, summary: true });
    for (const row of block) {
      const colWidth = tableWidth / row.values.length;
      const cells = row.values.map((value, i) => {
        const width = row.summary && i === 1 ? tableWidth - colWidth : colWidth;
        const type = row.emphasis ? tableHeading : tableFont;
        return { lines: wrap(ctx, value, type, width - 20), width };
      });
      const height = 20 + Math.max(...cells.map(cell => cell.lines.length)) * 28;
      tableRows.push({ cells, y, height, emphasis: row.emphasis }); y += height;
    }
    y += 16;
  }
  const prices = [
    ['报价数量', totals.quantity > 0 ? `${money.format(totals.quantity)} 件` : '—'],
    ['报价单价', totals.unitPrice > 0 ? price.format(totals.unitPrice) : '—'],
    ['税运说明', quote.includesTax ? (quote.includesShipping ? '含税含运' : '含税，不含运') : (quote.includesShipping ? '不含税，含运' : '不含税运')],
    ['订单总价', totals.grandTotal > 0 ? price.format(totals.grandTotal) : '—']
  ];
  const pricesY = y + 12;
  canvas.width = 900; canvas.height = pricesY + prices.length * 64 + 48;
  const fill = (color, x, yy, width, height) => { ctx.fillStyle = color; ctx.fillRect(x, yy, width, height); };
  const text = (value, x, yy, type, color, align = 'left') => { ctx.font = type; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(value, x, yy); };
  fill('#fff', 0, 0, canvas.width, canvas.height);
  brandLines.forEach((line, i) => text(line, 48, 84 + i * 34, font, '#596572'));
  text('单品报价明细', 852, 84, heading, '#253140', 'right');
  if (quote.quoteNumber) text(quote.quoteNumber, 852, 120, '20px sans-serif', '#596572', 'right');
  fill('#253140', 48, ruleY, tableWidth, 2);
  if (image) {
    const scale = Math.min(228 / image.naturalWidth, 304 / image.naturalHeight);
    const width = image.naturalWidth * scale, height = image.naturalHeight * scale;
    fill('#f4f6f8', 48, productY, 228, 304);
    ctx.drawImage(image, 48 + (228 - width) / 2, productY + (304 - height) / 2, width, height);
  }
  nameLines.forEach((line, i) => text(line, productX, productY + 34 + i * 48, heading, '#253140'));
  detailLines.forEach((line, i) => text(line, productX, productY + 34 + nameLines.length * 48 + i * 38, font, '#596572'));
  for (const row of tableRows) {
    if (row.emphasis) fill('#f4f6f8', 48, row.y, tableWidth, row.height);
    fill('#dce2e8', 48, row.y, tableWidth, 1);
    let x = 48;
    row.cells.forEach((cell, i) => {
      fill('#dce2e8', x, row.y, 1, row.height);
      cell.lines.forEach((line, lineIndex) => text(line, i === 0 ? x + 10 : x + cell.width - 10, row.y + 31 + lineIndex * 28, row.emphasis ? tableHeading : tableFont, '#253140', i === 0 ? 'left' : 'right'));
      x += cell.width;
    });
    fill('#dce2e8', 48 + tableWidth, row.y, 1, row.height);
    fill('#dce2e8', 48, row.y + row.height, tableWidth + 1, 1);
  }
  prices.forEach(([label, value], index) => {
    const yy = pricesY + index * 64, isTotal = index === prices.length - 1;
    if (isTotal) fill('#edf2f7', 48, yy, tableWidth, 64); else fill('#e1e5e9', 48, yy, tableWidth, 1);
    text(label, 68, yy + 42, font, '#596572');
    text(value, 832, yy + 42, isTotal ? heading : font, isTotal ? '#285386' : '#253140', 'right');
  });
  return canvas;
}

export async function downloadQuotationPng(customer, quote, style, totals) {
  const canvas = await renderQuotationPng(customer, quote, style, totals);
  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  if (!blob) throw new Error('无法生成报价图片');
  const url = URL.createObjectURL(blob), link = document.createElement('a');
  link.href = url; link.download = `单品报价明细-${quote.quoteNumber || style.styleNumber || '报价'}.png`; link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
