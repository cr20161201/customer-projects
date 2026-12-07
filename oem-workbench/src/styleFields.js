import { customerHanInitials } from '../customer-initials.js';

export async function readStylePhoto(file) {
  if (!file.type.startsWith('image/')) throw new Error('请选择图片文件');
  const photo = await new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.onerror = () => reject(new Error('图片读取失败')); reader.readAsDataURL(file); });
  const image = new Image(); image.src = photo;
  try { await image.decode(); } catch { throw new Error('图片无法读取，请选择有效的图片文件'); }
  return photo;
}
const STYLE_NUMBER_KEY = 'aopin-style-numbers-v1';
function customerInitials(name) {
  const words = name.normalize('NFKD').replace(/\p{M}/gu, '').match(/[a-z0-9]+|\p{Script=Han}/giu) || [];
  return words.map(word => {
    if (/^[a-z0-9]/i.test(word)) return words.length === 1 ? word : word[0];
    const code = word.codePointAt(0);
    for (const [start, letters] of customerHanInitials) { const letter = letters[code - start]; if (letter && letter !== '-') return letter; }
    return '';
  }).join('').toUpperCase().slice(0, 12) || 'KH';
}

export function reserveStyleNumber(style, customerName) {
  const customer = customerName.trim(), key = customer.toLowerCase();
  if (!customer || !style.style?.trim()) return;
  if (style.styleNumber && style.styleNumberCustomer === key) return;
  let registry;
  try { registry = JSON.parse(localStorage.getItem(STYLE_NUMBER_KEY) || 'null'); } catch { registry = null; }
  registry ||= { customers: {}, owners: {}, counters: {}, drafts: {} };
  let prefix = registry.customers[key];
  if (!prefix) {
    const base = customerInitials(customer); prefix = base;
    for (let suffix = 2; registry.owners[prefix] && registry.owners[prefix] !== key; suffix += 1) prefix = base + suffix;
    registry.customers[key] = prefix; registry.owners[prefix] = key;
  }
  const reservation = JSON.stringify([style.id, key]);
  if (!registry.drafts[reservation]) {
    const series = `style:${prefix}`; registry.counters[series] = (registry.counters[series] || 0) + 1;
    registry.drafts[reservation] = `#${prefix}-${String(registry.counters[series]).padStart(4, '0')}`;
  }
  style.styleNumber = registry.drafts[reservation]; style.styleNumberCustomer = key;
  localStorage.setItem(STYLE_NUMBER_KEY, JSON.stringify(registry));
}
