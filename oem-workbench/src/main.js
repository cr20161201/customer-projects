import { createApp, ref, computed } from 'vue';
import ArcoVue from '@arco-design/web-vue';
import '@arco-design/web-vue/dist/arco.css';
import './quotation.css';
import { loadQuotationDraft, saveQuotationDraft, addBlankStyle, addImportedStyle, setQuotationStatus } from './quotationStore.js';

const STORAGE_KEY = 'aopin-order-workbench-v2';
const STYLE_NUMBER_KEY = 'aopin-style-numbers-v1';
const currency = value => new Intl.NumberFormat('zh-CN', { style: 'currency', currency: 'CNY' }).format(Number(value) || 0);
const readState = () => { try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'); } catch { return {}; } };
const writeState = state => localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
const assetKey = value => String(value || '').trim().toLowerCase();

const quotation = {
  name: '报价工作台',
  setup() {
    const state = ref(readState());
    const draft = ref(loadQuotationDraft());
    const activeTab = ref('quotations');
    const active = computed(() => draft.value.styles.find(style => style.id === draft.value.activeStyleId) || draft.value.styles[0]);
    const search = ref('');
    const statusFilter = ref('all');
    const detail = ref(null);
    const detailVisible = ref(false);
    const selectedPrintStyles = ref([]);
    const customerOptions = computed(() => [...new Set([...(state.value.assets || []).filter(item => item.category === '客户').map(item => item.name), ...(state.value.orders || []).map(item => item.customer).filter(Boolean)])].sort((a, b) => a.localeCompare(b, 'zh-CN')));
    const costs = computed(() => (active.value?.lines || []).reduce((sum, line) => sum + (Number(line.unitPrice) || 0) * (Number(line.usage) || 0), 0) + Number(active.value?.unitCost || 0));
    const quantity = computed(() => Number(active.value?.totalQuantity) || 0);
    const unitPrice = computed(() => Number(draft.value.marginFactor) > 0 ? costs.value / Number(draft.value.marginFactor) : 0);
    const grandTotal = computed(() => unitPrice.value * quantity.value);
    const quotes = computed(() => (state.value.assets || []).filter(item => item.category === '客户').flatMap(customer => (customer.quotationHistory || []).map(quote => ({ customer, quote }))).sort((a, b) => new Date(b.quote.updatedAt || b.quote.savedAt || 0) - new Date(a.quote.updatedAt || a.quote.savedAt || 0)));
    const rows = computed(() => [
      ...(state.value.savedQuotationDrafts || []).map(saved => ({ type: 'draft', customer: saved.customer || '未选择客户', id: saved.id, saved })),
      ...quotes.value.map(entry => ({ type: 'quote', customer: entry.customer.name, id: entry.quote.id, quote: entry.quote, asset: entry.customer }))
    ].filter(row => (statusFilter.value === 'all' || (row.type === 'draft' ? 'draft' : row.quote.status || 'quoting') === statusFilter.value)
      && [row.customer, row.quote?.style, row.quote?.quoteNumber, row.saved?.style].filter(Boolean).join(' ').toLowerCase().includes(search.value.trim().toLowerCase())));
    const persist = () => { saveQuotationDraft(draft.value); state.value = readState(); };
    const select = style => { draft.value.activeStyleId = style.id; persist(); };
    const addBlank = () => { const style = addBlankStyle(draft.value); draft.value.activeStyleId = style.id; state.value = readState(); };
    const importFiles = async files => {
      for (const file of files) {
        if (!file.type.startsWith('image/')) continue;
        const photo = await new Promise(resolve => { const reader = new FileReader(); reader.onload = () => resolve(reader.result); reader.readAsDataURL(file); });
        addImportedStyle(draft.value, { name: file.name.replace(/\.[^.]+$/, ''), photo });
      }
      state.value = readState();
    };
    const onImport = value => importFiles(Array.isArray(value) ? value.map(item => item.file || item).filter(Boolean) : [...(value?.target?.files || [])]);
    const addCost = () => { active.value.lines ||= []; active.value.lines.push({ id: `cost-${Date.now()}`, category: '面料', name: '', unitPrice: '', usage: '' }); persist(); };
    const removeCost = index => { active.value.lines.splice(index, 1); persist(); };
    const saveDraft = () => {
      const saved = { ...structuredClone(draft.value), savedAt: new Date().toISOString(), updatedAt: new Date().toISOString(), status: 'draft' };
      const list = [...(state.value.savedQuotationDrafts || [])]; const index = list.findIndex(item => item.id === saved.id);
      if (index >= 0) list[index] = saved; else list.unshift(saved);
      state.value.savedQuotationDrafts = list; draft.value.status = 'draft'; writeState(state.value); activeTab.value = 'quotations';
    };
    const submit = () => {
      if (!draft.value.customer.trim()) return;
      const stateCopy = readState();
      const assets = stateCopy.assets || [];
      let customer = assets.find(item => item.category === '客户' && assetKey(item.name) === assetKey(draft.value.customer));
      if (!customer) { customer = { id: `asset-${Date.now()}`, category: '客户', name: draft.value.customer.trim(), orderIds: [], sources: [], quotationHistory: [] }; assets.push(customer); }
      customer.contact = draft.value.contact || customer.contact || '';
      customer.contactPhone = draft.value.contactPhone || customer.contactPhone || '';
      const quoteId = draft.value.editQuoteId || `quotation-${Date.now()}`;
      const previous = (customer.quotationHistory || []).find(item => item.id === quoteId);
      const quote = { ...structuredClone(draft.value), id: quoteId, quoteNumber: draft.value.quoteNumber || `Q-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${String(Date.now()).slice(-3)}`, customer: customer.name, status: 'quoting', quantity, unitPrice: unitPrice.value, grandTotal: grandTotal.value, savedAt: previous?.savedAt || new Date().toISOString(), updatedAt: new Date().toISOString() };
      customer.quotationHistory = [...(customer.quotationHistory || []).filter(item => item.id !== quoteId), quote];
      stateCopy.assets = assets; stateCopy.savedQuotationDrafts = (stateCopy.savedQuotationDrafts || []).filter(item => item.id !== draft.value.id); writeState(stateCopy);
      state.value = stateCopy; detail.value = { customer, quote }; activeTab.value = 'quotations';
    };
    const restore = row => { draft.value = structuredClone(row.saved); if (!draft.value.styles?.length) draft.value.styles = [{ id: 'main-style', style: draft.value.style || '', photo: draft.value.photo || '', lines: draft.value.lines || [], totalQuantity: draft.value.totalQuantity || '' }]; draft.value.activeStyleId ||= draft.value.styles[0].id; activeTab.value = 'editor'; persist(); };
    const editQuote = row => { draft.value = structuredClone(row.quote); if (!draft.value.styles?.length) draft.value.styles = [{ ...structuredClone(row.quote), id: row.quote.id }]; draft.value.editQuoteId = row.quote.id; draft.value.activeStyleId ||= draft.value.styles?.[0]?.id; activeTab.value = 'editor'; persist(); };
    const updateQuoteStatus = (row, status) => { row.quote.status = status; row.quote.updatedAt = new Date().toISOString(); writeState(state.value); };
    const printQuote = () => {
      if (!detail.value) return;
      const styles = (detail.value.quote.styles || []).filter(style => selectedPrintStyles.value.includes(style.id));
      const printable = styles.length ? styles : [detail.value.quote];
      const host = document.querySelector('#print-root');
      host.innerHTML = `<h1>${detail.value.customer.name} 报价单</h1>${printable.map(style => `<section><h2>${style.style || '款式'}</h2><p>款式编号：${style.styleNumber || '—'}</p><p>数量：${style.totalQuantity || style.quantity || 0} 件</p><p>报价：${currency(style.grandTotal || detail.value.quote.grandTotal)}</p></section>`).join('')}`;
      window.print();
    };
    const quoteDetail = row => { detail.value = { customer: row.asset, quote: row.quote }; detailVisible.value = true; selectedPrintStyles.value = (row.quote.styles || [row.quote]).map(style => style.id); };
    return { draft, active, activeTab, search, statusFilter, detail, detailVisible, selectedPrintStyles, customerOptions, costs, quantity, unitPrice, grandTotal, rows, currency, persist, select, addBlank, onImport, addCost, removeCost, saveDraft, submit, restore, editQuote, updateQuoteStatus, printQuote, quoteDetail };
  },
  template: `
    <section class="vue-quotation-shell">
      <header class="vue-quotation-toolbar"><a-tabs v-model:active-key="activeTab"><a-tab-pane key="quotations" title="报价单"/><a-tab-pane key="editor" title="新增报价"/></a-tabs><a-space v-if="activeTab === 'editor'"><a-button @click="saveDraft">保存草稿</a-button><a-button type="primary" @click="submit">提交报价</a-button></a-space></header>
      <section v-if="activeTab === 'quotations'" class="vue-quotation-list"><div class="vue-quotation-filters"><a-input-search v-model="search" placeholder="搜索客户、款式或报价单号" allow-clear/><a-select v-model="statusFilter" aria-label="报价状态"><a-option value="all">全部状态</a-option><a-option value="draft">草稿</a-option><a-option value="quoting">报价中</a-option><a-option value="confirmed">已确认</a-option></a-select><a-button type="primary" @click="activeTab = 'editor'">新建报价</a-button></div><a-grid :cols="4" :col-gap="16" :row-gap="16"><a-grid-item v-for="row in rows" :key="row.type + row.id"><a-card class="vue-quote-row" :title="row.type === 'draft' ? (row.saved.style || '报价草稿') : (row.quote.quoteNumber || row.quote.style)"><template #extra><a-tag>{{ row.type === 'draft' ? '草稿' : row.quote.status === 'confirmed' ? '已确认' : '报价中' }}</a-tag></template><p>{{ row.customer }} · {{ row.type === 'draft' ? (row.saved.styles?.length || 1) : (row.quote.styles?.length || 1) }} 款</p><p>{{ row.type === 'draft' ? '草稿' : currency(row.quote.grandTotal) }}</p><template #actions><a-button v-if="row.type === 'draft'" type="text" @click="restore(row)">继续编辑</a-button><template v-else><a-button type="text" @click="quoteDetail(row)">详情</a-button><a-button type="text" @click="editQuote(row)">编辑</a-button><a-select size="mini" :model-value="row.quote.status || 'quoting'" @change="value => updateQuoteStatus(row, value)"><a-option value="quoting">报价中</a-option><a-option value="confirmed">已确认</a-option><a-option value="void">已作废</a-option></a-select></template></template></a-card></a-grid-item></a-grid></section>
      <section v-else class="vue-quotation-page"><div class="vue-quotation-main">
        <a-card title="客户信息"><a-form :model="draft" layout="vertical"><a-grid :cols="4" :col-gap="16"><a-grid-item><a-form-item label="客户"><a-auto-complete v-model="draft.customer" :data="customerOptions" placeholder="搜索或输入客户" allow-clear @input="persist" /></a-form-item></a-grid-item><a-grid-item><a-form-item label="联系人"><a-input v-model="draft.contact" placeholder="选填" @input="persist" /></a-form-item></a-grid-item><a-grid-item><a-form-item label="联系方式"><a-input v-model="draft.contactPhone" placeholder="选填" @input="persist" /></a-form-item></a-grid-item><a-grid-item><a-form-item label="报价负责人"><a-input :model-value="draft.quoteOwner || draft.employee || '林总'" disabled /></a-form-item></a-grid-item></a-grid></a-form></a-card>
        <a-card title="报价款式" class="vue-style-card-panel"><template #extra><a-space><a-button @click="addBlank">空白款式</a-button><a-upload :show-file-list="false" accept="image/*" multiple @change="onImport"><a-button>导入款式图片</a-button></a-upload></a-space></template><a-grid :cols="4" :col-gap="12" :row-gap="12"><a-grid-item v-for="(style, index) in draft.styles" :key="style.id"><button class="vue-style-card" :class="{ active: style.id === draft.activeStyleId }" @click="select(style)"><span class="vue-style-photo"><img v-if="style.photo" :src="style.photo" alt=""/><span v-else>＋ 照片</span></span><strong>{{ style.style || '空白款式' }}</strong><small>{{ style.id === draft.activeStyleId ? '当前编辑' : '点击编辑' }}</small></button></a-grid-item></a-grid></a-card>
        <a-card title="当前款式"><a-form :model="active" layout="vertical"><a-form-item label="款式名称"><a-input v-model="active.style" placeholder="输入款式名称" @input="persist" /></a-form-item><a-grid :cols="3" :col-gap="16"><a-grid-item><a-form-item label="报价数量"><a-input-number v-model="active.totalQuantity" :min="0" @change="persist" /></a-form-item></a-grid-item><a-grid-item><a-form-item label="单件成本"><a-input-number v-model="active.unitCost" :min="0" :precision="2" @change="persist" /></a-form-item></a-grid-item><a-grid-item><a-form-item label="报价系数"><a-input-number v-model="draft.marginFactor" :min="0.01" :max="1" :step="0.01" :precision="2" @change="persist" /></a-form-item></a-grid-item></a-grid><div class="vue-cost-lines"><div class="vue-cost-heading"><strong>成本明细</strong><a-button size="small" @click="addCost">添加成本项</a-button></div><div v-for="(line, index) in active.lines || []" :key="line.id" class="vue-cost-line"><a-select v-model="line.category" @change="persist"><a-option value="面料">面料</a-option><a-option value="辅料">辅料</a-option><a-option value="工艺">工艺</a-option></a-select><a-input v-model="line.name" placeholder="成本项" @input="persist"/><a-input-number v-model="line.unitPrice" :min="0" :precision="2" placeholder="单价" @change="persist"/><a-input-number v-model="line.usage" :min="0" :precision="4" placeholder="用量" @change="persist"/><a-button status="danger" type="text" @click="removeCost(index)">删除</a-button></div></div></a-form></a-card>
      </div><aside><a-card title="实时报价"><a-statistic title="报价数量" :value="quantity" suffix="件"/><a-statistic title="单件成本" :value="costs" prefix="¥" :precision="2"/><a-statistic title="报价单价" :value="unitPrice" prefix="¥" :precision="2"/><a-statistic title="整单金额" :value="grandTotal" prefix="¥" :precision="2"/></a-card></aside></section>
      <a-modal v-model:visible="detailVisible" title="报价详情" :footer="false" width="760px"><template v-if="detail"><a-descriptions :column="2" bordered><a-descriptions-item label="客户">{{ detail.customer.name }}</a-descriptions-item><a-descriptions-item label="报价单号">{{ detail.quote.quoteNumber }}</a-descriptions-item><a-descriptions-item label="联系人">{{ detail.quote.contact || '—' }}</a-descriptions-item><a-descriptions-item label="联系方式">{{ detail.quote.contactPhone || '—' }}</a-descriptions-item><a-descriptions-item label="整单金额">{{ currency(detail.quote.grandTotal) }}</a-descriptions-item></a-descriptions><h3>打印款式</h3><a-checkbox-group v-model="selectedPrintStyles"><a-space direction="vertical"><a-checkbox v-for="style in detail.quote.styles || [detail.quote]" :key="style.id" :value="style.id">{{ style.style || '未命名款式' }} · {{ style.styleNumber || '无编号' }}</a-checkbox></a-space></a-checkbox-group><div class="vue-detail-actions"><a-button type="primary" @click="printQuote">打印所选款式</a-button></div></template></a-modal>
    </section>`
};

const mountVueQuotation = () => {
  if (!['quotations', 'quotation-management'].some(route => location.hash.slice(1).startsWith(route))) return;
  if (!document.querySelector('#app')) {
    document.addEventListener('DOMContentLoaded', mountVueQuotation, { once: true });
    return;
  }
  try {
    const vueApp = createApp(quotation);
    vueApp.config.errorHandler = error => {
      console.error('[Vue quotation]', error);
      document.querySelector('#app').innerHTML = '<section style="padding:24px"><h2>报价页面加载失败</h2><p>请刷新页面重试。</p></section>';
    };
    vueApp.use(ArcoVue).mount('#app');
    window.__vueQuotationMounted = true;
  } catch (error) {
    console.error('[Vue quotation mount]', error);
    window.__vueQuotationMounted = false;
  }
};
mountVueQuotation();
window.addEventListener('hashchange', () => { if (['quotations', 'quotation-management'].some(route => location.hash.slice(1).startsWith(route))) location.reload(); });
