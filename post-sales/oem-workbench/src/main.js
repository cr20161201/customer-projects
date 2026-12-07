import BulkOrders, { items as bulkItems, statusOf as bulkStatus } from './BulkOrders.js';
import { can as hasGrant, employeeGrants, permissionGroups, permissionLabels, roleGrants } from './demoPermissions.js';
import { assetId, belongsTo, backfillAssetRelations } from './assetRelations.js';
import { normalizePurchase } from './purchaseOrderModel.js';
import PurchaseOrdersModule from './PurchaseOrdersModule.js';
import MaterialNameInput from './MaterialNameInput.js';
import { quoteSizePresets, parseQuoteSizes, existingQuoteSizes, syncQuoteSizeRows, updateQuoteColors } from './quotationMatrix.js';
import { matchesQuotation } from './quotationFilters.js';
import { createApp, computed, reactive, ref, watch } from 'vue';
import DemoAccountPanel from './DemoAccountPanel.js';
import SampleProjectsModule from './SampleProjectsModule.js';
import { IconSearch, IconPlus, IconFile, IconExperiment, IconSkin, IconOrderedList, IconUnorderedList, IconFolder, IconSettings, IconDown } from '@arco-design/web-vue/es/icon';
import ArcoVue, { Message, Modal } from '@arco-design/web-vue';
import '@arco-design/web-vue/dist/arco.css';
import './quotation.css';
import { downloadQuotationPng, renderQuotationPng } from './quotationOutput.js';
import { readStylePhoto, reserveStyleNumber } from './styleFields.js';
import { initializeStorage, loadState, saveState, resetToDemoState, createQuotationDraft, createStyle, newId, logAction, quotationTotals, normalizeQuotationDraft } from './quotationStore.js';

const money = value => new Intl.NumberFormat('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(value) || 0);
const quoteStyleList = quote => {
  if (!quote.styles?.length) return [quote];
  if (quote.style && !quote.styles.some(style => style.id === quote.activeStyleId)) return [{ ...quote, id: quote.activeStyleId || quote.id || 'main-style' }, ...quote.styles];
  return quote.styles;
};
const clone = value => JSON.parse(JSON.stringify(value));

const App = {
  directives: {
    fitPreview: {
      mounted(element) {
        const sheet = element.firstElementChild;
        const resize = () => { sheet.style.zoom = element.clientWidth / 760; };
        element.previewObserver = new ResizeObserver(resize);
        element.previewObserver.observe(element);
        resize();
      },
      unmounted(element) { element.previewObserver?.disconnect(); }
    }
  },
  components: { BulkOrders, PurchaseOrdersModule, MaterialNameInput, DemoAccountPanel, SampleProjectsModule, IconSearch, IconPlus, IconFile, IconExperiment, IconSkin, IconOrderedList, IconUnorderedList, IconFolder, IconSettings, IconDown },
  setup() {
    const state = reactive(loadState());
    const initialRoute = location.hash.slice(1) || 'quotation-management/singles';
    const route = ref(initialRoute.startsWith('orders/') ? 'orders' : initialRoute === 'settings/logs' ? 'settings' : initialRoute);
    const query = ref('');
    const navIcons = { '报价单': 'IconFile', '打样项目': 'IconExperiment', '样衣管理': 'IconSkin', '大货订单': 'IconOrderedList', '采购单': 'IconUnorderedList', '面料': 'IconFolder', '辅料': 'IconFolder', '客户': 'IconFolder', '供应商': 'IconFolder', '角色管理': 'IconSettings', '员工档案': 'IconSettings' };
    const materialCategories = { fabric: '面料', accessory: '辅料', customers: '客户', suppliers: '供应商' };
    const materialTab = ref(materialCategories[route.value.split('/')[1]] || '面料');
    const assetStatus = ref('');
    const supplierType = ref('');
    const relatedMaterialType = ref('');
    const assetDetailId = ref('');
    const assetDetail = computed(() => state.assets.find(asset => asset.id === assetDetailId.value));
    const assetDetailOpen = ref(false);
    const assetDetailTab = ref('base');
    const relatedPurchase = ref(null);
    const relatedBulkOrder = ref(null);
    const showAssetDetail = asset => {
      assetDetailId.value = asset.id;
      assetDetailTab.value = 'base';
      relatedMaterialType.value = '';
      assetDetailOpen.value = true;
    };
    if (backfillAssetRelations(state)) saveState(state);
    const quoteStatus = ref('all');
    const quoteLink = ref('all');
    const quoteUpdated = ref('all');
    const appliedQuoteFilters = ref({ search: '', status: 'all', link: 'all', updated: 'all' });
    const applyQuoteFilters = () => { appliedQuoteFilters.value = { search: query.value, status: quoteStatus.value, link: quoteLink.value, updated: quoteUpdated.value }; };
    const clearQuoteFilters = () => { query.value = ''; quoteStatus.value = 'all'; quoteLink.value = 'all'; quoteUpdated.value = 'all'; applyQuoteFilters(); };
    const quoteDraft = ref(normalizeQuotationDraft(clone(state.quotationDraft || createQuotationDraft())));
    const quoteTab = ref(state.quoteEditorOpen ? 'editor' : 'list');
    const detailQuote = ref(null);
    const detailVisible = ref(false);
    const quoteOutputOpen = ref(false);
    const quoteOutputMode = ref('print');
    const quoteOutputStyleIds = ref([]);
    const detailPreviewUrls = ref([]);
    let detailPreviewSequence = 0;
    const showDialog = ref(false);
    const orderStatusFilter = ref('全部状态');
    const projectStatusFilter = ref('全部状态');
    const appliedBusinessFilters = ref({ search: '', sampleStatus: '全部样衣', projectStatus: '全部状态', orderStatus: '全部状态' });
    const applyBusinessFilters = () => { appliedBusinessFilters.value = { search: query.value.trim(), sampleStatus: sampleTrackingFilter.value, projectStatus: projectStatusFilter.value, orderStatus: orderStatusFilter.value }; };
    const clearBusinessFilters = () => { query.value = ''; sampleTrackingFilter.value = '全部样衣'; projectStatusFilter.value = '全部状态'; orderStatusFilter.value = '全部状态'; applyBusinessFilters(); };
    if (!Array.isArray(state.purchases)) state.purchases = [];
    const dialogTitle = ref('');
    const dialogType = ref('');
    const dialogForm = reactive({});
    const can = permission => hasGrant(state, permission);
    const changeEmployee = id => {
      const employee = state.employees.find(item => item.id === id);
      if (!employee) return;
      state.demoEmployeeId = employee.id;
      state.employee = employee.name;
      state.activeRole = employee.roles[0] || '';
      quoteTab.value = 'list';
      showDialog.value = false;
      logAction(state, '切换演示员工', employee.name);
      saveState(state);
    };
    const activeRole = computed(() => state.activeRole || '未分配角色');
    const activeEmployeeId = computed(() => state.demoEmployeeId || state.employees.find(item => item.name === state.employee)?.id || '');
    const routeGrant = computed(() => {
      const value = route.value;
      if (value.startsWith('quotation-samples/') || value.startsWith('quotation-preview/')) return 'quote.view';
      if (value.startsWith('sample-orders/')) return 'sample.view';
      if (value.startsWith('bulk-order/')) return 'order.view';
      if (value.startsWith('quotation')) return 'quote.view';
      if (value === 'samples' || value.startsWith('sample-project/')) return 'sample.view';
      if (value === 'sample-library') return 'library.view';
      if (value === 'orders') return 'order.view';
      if (value === 'purchases') return 'purchase.view';
      if (value.startsWith('materials')) return 'asset.view';
      if (value === 'settings/roles') return 'role.manage';
      if (value === 'assets/employees') return 'employee.manage';
      return '';
    });
    const routeAllowed = computed(() => !routeGrant.value || can(routeGrant.value));
    watch(activeEmployeeId, () => {
      detailVisible.value = false;
      quoteOutputOpen.value = false;
      sampleDetailOpen.value = false;
      sampleTrackingEditorOpen.value = false;
      assetDetailOpen.value = false;
      relatedPurchase.value = null;
      relatedBulkOrder.value = null;
    }, { flush: 'post' });
    const canEditQuote = () => can('quote.view') && can('quote.cost') && can('quote.edit');
    const customers = computed(() => state.assets.filter(asset => asset.category === '客户'));
    const suppliers = computed(() => state.assets.filter(asset => asset.category === '供应商'));
    const assetRows = computed(() => state.assets.filter(asset => {
      if (asset.category !== materialTab.value) return false;
      if (assetStatus.value && assetStatus.value !== (asset.active === false ? 'disabled' : 'active')) return false;
      if (asset.category === '供应商' && supplierType.value && !asset.supplierType?.includes(supplierType.value)) return false;
      const fields = ['客户', '供应商'].includes(asset.category)
        ? [asset.name, asset.contact, asset.contactPhone] : [asset.name, asset.spec, asset.color, defaultSupplier(asset)];
      return fields.join(' ').toLowerCase().includes(query.value.trim().toLowerCase());
    }));
    const defaultSupplier = asset => suppliers.value.find(item => item.id === asset.supplierId)?.name || asset.supplier || '';
    const relatedMaterials = computed(() => assetDetail.value ? state.assets.filter(asset =>
      ['面料', '辅料'].includes(asset.category) && belongsTo(asset, assetDetail.value, 'supplier')
      && (!relatedMaterialType.value || asset.category === relatedMaterialType.value)) : []);
    const relatedPurchases = computed(() => assetDetail.value ? state.purchases.filter(order =>
      belongsTo(order, assetDetail.value, 'supplier')).map(normalizePurchase) : []);
    const relatedOrders = computed(() => assetDetail.value ? state.productionOrders.filter(order =>
      belongsTo(order, assetDetail.value, 'customer')) : []);

    const quotations = computed(() => state.assets.filter(item => item.category === '客户').flatMap(customer => (customer.quotationHistory || []).map(quote => ({ customer, quote }))).sort((a, b) => new Date(b.quote.updatedAt || b.quote.savedAt || 0) - new Date(a.quote.updatedAt || a.quote.savedAt || 0)));
    const findQuote = quoteId => quotations.value.find(item => item.quote.id === quoteId)?.quote;
    const quoteProjectGroups = computed(() => {
      const quoteId = decodeURIComponent(route.value.slice('quotation-samples/'.length));
      const quote = findQuote(quoteId);
      if (!quote) return [];
      const styles = quote.styles?.length ? quote.styles : [quote];
      return styles.map(style => ({
        style,
        projects: state.sampleProjects.filter(project => project.quoteId === quoteId
          && (project.styleId === style.id || (!project.styleId && style.styleNumber && project.styleNumber === style.styleNumber)))
      }));
    });
    const relatedSampleProject = computed(() => state.sampleProjects.find(project => project.id === decodeURIComponent(route.value.slice('sample-orders/'.length))));
    const sampleProjectOrders = computed(() => {
      const project = relatedSampleProject.value;
      if (!project) return [];
      const sampleIds = new Set((project.rounds || []).filter(round => round.isPreproductionSample || round.id === project.preproductionRoundId).map(round => `${project.id}:${round.id}`));
      return state.productionOrders.filter(order => (order.lines || []).some(line => sampleIds.has(line.sampleId))
        || sampleIds.has(order.sampleId || (order.sourceType === 'sample' ? order.sourceId : '')));
    });
    const routeBulkOrder = computed(() => state.productionOrders.find(order => order.id === decodeURIComponent(route.value.slice('bulk-order/'.length))));
    const openNewTab = path => window.open(`${location.origin}${location.pathname}${path}`, '_blank', 'noopener,noreferrer');
    const openQuoteProjects = quote => openNewTab(`#quotation-samples/${encodeURIComponent(quote.id)}`);
    const quoteProjectCount = quote => state.sampleProjects.filter(project => project.quoteId === quote.id).length;
    const quotationRows = computed(() => [...(state.savedQuotationDrafts || []).map(saved => (saved.status === 'void' ? { type: 'quote', quote: saved, customer: saved.customer || '未选择客户' } : { type: 'draft', saved, customer: saved.customer || '未选择客户' })), ...quotations.value.map(row => ({ type: 'quote', customerAsset: row.customer, customer: row.customer.name, quote: row.quote }))].filter(row => matchesQuotation(row, appliedQuoteFilters.value, state)));

    const activeStyle = computed(() => quoteDraft.value.styles.find(style => style.id === quoteDraft.value.activeStyleId) || quoteDraft.value.styles[0]);
    const styleTotals = computed(() => activeStyle.value ? quotationTotals(activeStyle.value, quoteDraft.value.marginFactor) : { cost: 0, quantity: 0, unitPrice: 0, grandTotal: 0, totals: {} });
    const quoteStyleTotals = style => quotationTotals(style, quoteDraft.value.marginFactor);
    const quoteQuantity = computed(() => quoteDraft.value.styles.reduce((sum, style) => sum + quotationTotals(style, quoteDraft.value.marginFactor).quantity, 0));
    const quoteTotal = computed(() => quoteDraft.value.styles.reduce((sum, style) => sum + quotationTotals(style, quoteDraft.value.marginFactor).grandTotal, 0));
    const quoteStylePreviewUrls = ref([]);
    let quotePreviewSequence = 0;
    let quotePreviewTimer;
    watch(quoteDraft, draft => {
      clearTimeout(quotePreviewTimer);
      const sequence = ++quotePreviewSequence;
      quotePreviewTimer = setTimeout(async () => {
        try {
          const previews = [];
          for (const style of draft.styles) {
            const canvas = await renderQuotationPng(draft.customer, draft, style, quotationTotals(style, draft.marginFactor));
            previews.push(canvas.toDataURL('image/png'));
          }
          if (sequence === quotePreviewSequence) quoteStylePreviewUrls.value = previews;
        } catch {
          if (sequence === quotePreviewSequence) quoteStylePreviewUrls.value = [];
        }
      }, 160);
    }, { deep: true, immediate: true });
    const visibleRoles = computed(() => state.roles.filter(role => `${role.name} ${role.group} ${role.permissions.join(' ')}`.toLowerCase().includes(query.value.toLowerCase())));
    const visibleEmployees = computed(() => state.employees.filter(employee => `${employee.name} ${employee.roles.join(' ')}`.toLowerCase().includes(query.value.toLowerCase())));
    // Business module read models keep list pages on the same shared demo data.
    const sampleRoundRows = computed(() => state.sampleProjects.flatMap(project => (project.rounds || []).map(round => ({ ...round, cover: round.works?.sample?.attachments?.find(file => file.type?.startsWith('image/'))?.data || round.cover || '', isPreproductionSample: round.isPreproductionSample || round.id === project.preproductionRoundId, projectId: project.id, projectName: project.name, customer: project.customer, customerId: project.customerId }))));
    const filteredSampleProjects = computed(() => state.sampleProjects.filter(item => {
      const search = `${item.id} ${item.name} ${item.customer} ${item.status} ${item.quoteNumber || item.quoteId || ''}`.toLowerCase().includes(appliedBusinessFilters.value.search.toLowerCase());
      const status = item.status || '进行中';
      return search && (appliedBusinessFilters.value.projectStatus === '全部状态' || status === appliedBusinessFilters.value.projectStatus);
    }));
    const sampleTrackingFilter = ref('全部样衣');
    const sampleTrackingEditorOpen = ref(false);
    const sampleTrackingEditor = reactive({ projectId: '', roundId: '', name: '', status: '待寄样', feedback: '' });
    const sampleDetailOpen = ref(false);
    const sampleDetail = reactive({ project: {}, round: {} });
    const sampleTrackingStatus = round => {
      const made = round.works?.sample?.status === '已完成' || round.completedAt || round.madeAt || ['已完成', '已制作', '待寄样', '待客户反馈', '待客户确认', '已反馈', '无需反馈', '无需客户确认', '客户已确认'].includes(round.status);
      if (!made) return '';
      if (round.customerConfirmed || round.tracking?.status === '客户已确认') return '已反馈';
      return round.tracking?.status || (round.status === '无需客户确认' ? '无需反馈' : round.status) || '待寄样';
    };
    const sampleOrderNumbers = computed(() => {
      const ordersBySample = new Map();
      for (const order of state.productionOrders || []) {
        for (const sampleId of new Set(bulkItems(order).map(line => line.sampleId).filter(Boolean))) {
          const numbers = ordersBySample.get(sampleId) || [];
          numbers.push(order.id, order.orderNumber || '');
          ordersBySample.set(sampleId, numbers);
        }
      }
      return ordersBySample;
    });
    const relatedSamples = computed(() => assetDetail.value ? sampleRoundRows.value.filter(round =>
      belongsTo(round, assetDetail.value, 'customer') && sampleTrackingStatus(round)) : []);
    const filteredSampleRounds = computed(() => sampleRoundRows.value.filter(round => {
      const status = sampleTrackingStatus(round);
      const matchesStatus = appliedBusinessFilters.value.sampleStatus === '全部样衣' || status === appliedBusinessFilters.value.sampleStatus;
      const matchesSearch = `${round.id} ${round.name} ${round.projectName} ${round.customer} ${status} ${round.tracking?.location || ''} ${(sampleOrderNumbers.value.get(`${round.projectId}:${round.id}`) || []).join(' ')}`.toLowerCase().includes(appliedBusinessFilters.value.search.toLowerCase());
      return Boolean(status) && matchesStatus && matchesSearch;
    }));
    const openSampleTracking = round => { if (!(can('library.view') && can('library.track'))) return; Object.assign(sampleTrackingEditor, { projectId: round.projectId, roundId: round.id, name: `${round.projectName} · ${round.name || round.id}`, status: sampleTrackingStatus(round), feedback: round.tracking?.feedback || '' }); sampleTrackingEditorOpen.value = true; };
    const openSampleDetail = row => { if (!(can('library.view'))) return;
      const project = state.sampleProjects.find(item => item.id === row.projectId);
      const round = project?.rounds?.find(item => item.id === row.id);
      if (!project || !round) return;
      Object.assign(sampleDetail, { project: clone(project), round: clone(round) });
      sampleDetailOpen.value = true;
    };
    const saveSampleTracking = () => { if (!(can('library.view') && can('library.track'))) return;
      const project = state.sampleProjects.find(item => item.id === sampleTrackingEditor.projectId);
      const round = project?.rounds?.find(item => item.id === sampleTrackingEditor.roundId);
      if (!round) return;
      round.tracking ||= {};
      round.tracking.status = sampleTrackingEditor.status;
      round.tracking.feedback = sampleTrackingEditor.feedback;
      round.tracking.updatedAt = new Date().toISOString();
      round.tracking.updatedBy = state.employee;
      logAction(state, '更新样衣寄样状态', `${project.name} · ${round.name} · ${round.tracking.status}${round.tracking.feedback ? ` · ${round.tracking.feedback}` : ''}`);
      saveState(state);
      sampleTrackingEditorOpen.value = false;
    };
    const nav = computed(() => [
      { title: '报价单', href: '#quotation-management/singles', grant: 'quote.view', group: '业务模块' },
      { title: '打样项目', href: '#samples', grant: 'sample.view', group: '业务模块' }, { title: '样衣管理', href: '#sample-library', grant: 'library.view', group: '业务模块' }, { title: '大货订单', href: '#orders', grant: 'order.view', group: '业务模块' }, { title: '采购单', href: '#purchases', grant: 'purchase.view', group: '业务模块' },
      { title: '面料', href: '#materials/fabric', group: '资料' }, { title: '辅料', href: '#materials/accessory', group: '资料' }, { title: '客户', href: '#materials/customers', group: '资料' }, { title: '供应商', href: '#materials/suppliers', group: '资料' },
      { title: '角色管理', href: '#settings/roles', grant: 'role.manage', group: '系统设置' }, { title: '员工档案', href: '#assets/employees', grant: 'employee.manage', group: '系统设置' }
    ].filter(item => can(item.grant || 'asset.view')));
    const syncRoute = value => { route.value = value.startsWith('orders/') ? 'orders' : value === 'settings/logs' ? 'settings' : value; assetStatus.value = ''; supplierType.value = ''; if (value.startsWith('materials/')) materialTab.value = ({ fabric: '面料', accessory: '辅料', customers: '客户', suppliers: '供应商' })[value.split('/')[1]] || '面料'; };
    const go = href => { location.hash = href; syncRoute(href.slice(1)); query.value = ''; quoteTab.value = 'list'; };
    window.addEventListener('hashchange', () => { syncRoute(location.hash.slice(1) || 'quotation-management/singles'); query.value = ''; if (!route.value.startsWith('quotation')) quoteTab.value = 'list'; });
    watch(quoteDraft, value => { state.quotationDraft = value; if (quoteDraft.value.customer?.trim() && activeStyle.value?.style?.trim()) ensureStyleNumber(activeStyle.value); saveState(state); }, { deep: true });
    watch(quoteTab, value => { state.quoteEditorOpen = value === 'editor'; saveState(state); });
    const openNewQuote = () => { if (!(canEditQuote())) return; quoteDraft.value = createQuotationDraft(); quoteDraft.value.styles.push(createStyle()); quoteDraft.value.activeStyleId = quoteDraft.value.styles[0].id; quoteDraft.value.quoteOwner = state.employee; quoteTab.value = 'editor'; };
    const loadQuoteDraft = saved => { if (!(canEditQuote())) return; if (saved.status === 'void') return; quoteDraft.value = normalizeQuotationDraft(clone(saved)); quoteDraft.value.editQuoteId = ''; quoteTab.value = 'editor'; };
    const editQuote = row => { if (!(canEditQuote())) return; if (['confirmed', 'void'].includes(row.quote.status)) return; quoteDraft.value = normalizeQuotationDraft(clone(row.quote)); quoteDraft.value.editQuoteId = row.quote.id; quoteDraft.value.customer = row.customer; quoteTab.value = 'editor'; };
    const copyQuote = quote => { if (!(canEditQuote())) return; quoteDraft.value = normalizeQuotationDraft(clone(quote)); quoteDraft.value.id = newId('DRAFT'); quoteDraft.value.quoteNumber = ''; quoteDraft.value.editQuoteId = ''; quoteDraft.value.status = 'draft'; quoteDraft.value.styles.forEach(style => { style.id = newId('STYLE'); }); quoteDraft.value.activeStyleId = quoteDraft.value.styles[0]?.id || ''; quoteTab.value = 'editor'; logAction(state, '复制报价为新草稿', quote.quoteNumber); };
    const addStyle = () => { const style = createStyle(); quoteDraft.value.styles.push(style); quoteDraft.value.activeStyleId = style.id; };
    const ensureStyleNumber = style => reserveStyleNumber(style, quoteDraft.value.customer);
    const importStyleFiles = async event => {
      const files = Array.from(event.target.files || []);
      try {
        const imported = [];
        for (const file of files) {
          const photo = await readStylePhoto(file);
          const style = createStyle(); style.style = file.name.replace(/\.[^.]+$/, ''); style.photo = photo; imported.push(style);
        }
        quoteDraft.value.styles.push(...imported);
        if (imported.length) quoteDraft.value.activeStyleId = imported[0].id;
      } catch (error) { Message.error(error.message || '导入失败，请重试'); }
      finally { event.target.value = ''; }
    };
    const deleteStyle = style => { if (quoteDraft.value.styles.length <= 1) return; quoteDraft.value.styles = quoteDraft.value.styles.filter(item => item.id !== style.id); if (quoteDraft.value.activeStyleId === style.id) quoteDraft.value.activeStyleId = quoteDraft.value.styles[0].id; };
    const sizeRangeInput = ref('');
    const sizePresetsOpen = ref(false);
    const selectSizePreset = preset => {
      clearTimeout(matrixTimer);
      sizePresetsOpen.value = false;
      const style = activeStyle.value;
      const sizes = parseQuoteSizes(preset.range);
      const apply = () => {
        if (activeStyle.value !== style) return;
        sizeRangeInput.value = preset.range;
        applyMatrix();
      };
      const removed = (style.colors || []).flatMap(color => color.sizes).filter(row => !sizes.includes(row.size) && Number(row.quantity) > 0);
      if (removed.length) Modal.confirm({ title: '切换尺码范围？', content: '新范围会移除部分已填写数量的尺码，相同尺码的数量会保留。', okText: '切换范围', cancelText: '取消', onOk: apply });
      else apply();
    };
    const colorNamesInput = ref('');
    const matrixError = ref('');
    const matrixSizes = computed(() => activeStyle.value ? existingQuoteSizes(activeStyle.value) : []);
    const namedColors = computed(() => (activeStyle.value?.colors || []).filter(color => color.name.trim()));
    let matrixTimer;
    watch(() => activeStyle.value?.id, () => {
      clearTimeout(matrixTimer);
      sizePresetsOpen.value = false;
      sizeRangeInput.value = activeStyle.value?.quoteSizeRange ?? matrixSizes.value.join('、');
      colorNamesInput.value = namedColors.value.map(color => color.name).join('、');
      matrixError.value = '';
    }, { immediate: true });
    const previewMatrix = event => {
      clearTimeout(matrixTimer); matrixError.value = '';
      if (!event.isComposing) matrixTimer = setTimeout(() => applyMatrix(true), 350);
    };
    const applyMatrix = (quiet = false) => {
      clearTimeout(matrixTimer);
      const sizes = parseQuoteSizes(sizeRangeInput.value);
      if (!sizes || (!sizes.length && matrixSizes.value.length)) { if (!quiet) matrixError.value = '请输入尺码范围（如 XS–XXL）或用逗号分隔的尺码。'; return; }
      const names = [...new Set(colorNamesInput.value.split(/[,，、;；\n]+/).map(name => name.trim()).filter(Boolean))];
      if (quiet && (!sizes.length || !names.length)) return;
      activeStyle.value.colors = updateQuoteColors(activeStyle.value.colors || [], names, sizes);
      syncQuoteSizeRows(activeStyle.value, sizes);
      activeStyle.value.quoteSizeRange = sizeRangeInput.value;
      if (!quiet) colorNamesInput.value = names.join('、'); matrixError.value = '';
    };
    const focusColors = () => document.querySelector('#quote-color-names')?.focus();
    const removeColor = color => { activeStyle.value.colors = activeStyle.value.colors.filter(item => item !== color); colorNamesInput.value = namedColors.value.map(item => item.name).join('、'); };
    const colorQuantity = color => color.sizes.reduce((sum, row) => sum + (Number(row.quantity) || 0), 0);
    const costCategories = ['面料', '辅料', '工艺'];
    const costLines = category => activeStyle.value.lines.filter(line => line.category === category);
    const addCost = category => activeStyle.value.lines.push({ id: newId('COST'), category, name: '', unitPrice: null, usage: null });
    const removeCost = line => { activeStyle.value.lines = activeStyle.value.lines.filter(item => item !== line); };
    const replaceStylePhoto = async (event, style) => {
      const file = event.target.files?.[0];
      try {
        if (!file) return;
        const photo = await readStylePhoto(file);
        if (quoteDraft.value.styles.includes(style)) style.photo = photo;
      } catch (error) { Message.error(error.message || '图片读取失败'); }
      finally { event.target.value = ''; }
    };
    const chooseMaterial = (line, asset) => { line.name = asset.name; line.materialId = asset.id; line.sourceType = 'archive'; line.materialSnapshot = { name: asset.name, spec: asset.spec || '', color: asset.color || '', unit: asset.unit || '', supplier: asset.supplier || '' }; line.usage ??= null; materialSearchLine.value = null; materialSearchOpen.value = false; };
    const materialSearchLine = ref(null);
    const materialSearchOpen = ref(false);
    const materialSearchQuery = ref('');
    const materialSearchCategory = computed(() => materialSearchLine.value?.category || '面料');
    const materialMatches = computed(() => state.assets.filter(asset => asset.category === materialSearchCategory.value && asset.active !== false && `${asset.name} ${asset.spec || ''} ${asset.color || ''} ${asset.supplier || ''}`.toLowerCase().includes(materialSearchQuery.value.trim().toLowerCase())));
    const openMaterialSearch = line => { materialSearchLine.value = line; materialSearchQuery.value = line.name || ''; materialSearchOpen.value = true; };
    let quickCreateTimer;
    const quickAddMaterial = line => {
      if (!can('asset.edit')) return;
      materialSearchOpen.value = false;
      clearTimeout(quickCreateTimer);
      quickCreateTimer = setTimeout(() => {
        if (!can('asset.edit')) return;
        materialTab.value = line.category;
        openAssetDialog();
        dialogForm.sourceLineId = line.id;
        dialogForm.category = line.category;
      }, 160);
    };
    const removeStylePhoto = style => { style.photo = ''; };
    const markTemporaryMaterial = line => { line.materialId = ''; line.sourceType = 'temporary'; line.materialSnapshot = null; };
    const makeArchiveFromLine = line => { materialTab.value = line.category === '面料' ? '面料' : '辅料'; openAssetDialog(); dialogForm.name = line.name; dialogForm.category = materialTab.value; dialogForm.sourceLineId = line.id; };
    const saveQuoteDraft = () => { if (!(canEditQuote())) return; if (quoteDraft.value.editQuoteId) return; const item = clone(quoteDraft.value); item.status = 'draft'; item.savedAt ||= new Date().toISOString(); item.updatedAt = new Date().toISOString(); const list = [...state.savedQuotationDrafts]; const index = list.findIndex(saved => saved.id === item.id); if (index >= 0) list[index] = item; else list.unshift(item); state.savedQuotationDrafts = list; logAction(state, '保存报价草稿', item.customer); state.quoteEditorOpen = false; saveState(state); quoteTab.value = 'list'; };
    const submitQuote = () => { if (!(canEditQuote())) return;
      const editId = quoteDraft.value.editQuoteId;
      const originalQuote = editId ? state.assets.flatMap(asset => asset.category === '客户' ? asset.quotationHistory || [] : []).find(quote => quote.id === editId) : null;
      if (editId && (!originalQuote || (originalQuote.status || 'quoting') !== 'quoting')) { Message.error('当前报价已不可编辑，请返回列表查看。'); return; }
      if (!quoteDraft.value.customer.trim()) { Message.error('请先填写客户名称。'); return; }
      if (!quoteDraft.value.styles.length || quoteDraft.value.styles.some(style => !style.style.trim())) { Message.error('请填写每款的款式名称。'); return; }
      if (!(Number(quoteDraft.value.marginFactor) > 0 && Number(quoteDraft.value.marginFactor) <= 1) || quoteDraft.value.styles.some(style => { const totals = quotationTotals(style, quoteDraft.value.marginFactor); return totals.quantity <= 0 || totals.cost <= 0 || style.lines.some(line => Number(line.unitPrice) < 0 || Number(line.usage) < 0); })) { Message.error('请检查报价系数、各款数量和成本明细。'); return; }
      const customerName = quoteDraft.value.customer.trim();
      let customer = state.assets.find(item => item.category === '客户' && item.name.toLowerCase() === customerName.toLowerCase());
      if (!customer) { customer = { id: newId('CUS'), category: '客户', name: customerName, contact: quoteDraft.value.contact || '', contactPhone: quoteDraft.value.contactPhone || '', note: '', active: true, quotationHistory: [], orderIds: [], sources: [] }; state.assets.push(customer); }
      customer.contact = quoteDraft.value.contact || customer.contact;
      customer.contactPhone = quoteDraft.value.contactPhone || customer.contactPhone;
      const id = quoteDraft.value.editQuoteId || newId('QUOTE');
      const totalQuantity = quoteDraft.value.styles.reduce((sum, style) => sum + quotationTotals(style, quoteDraft.value.marginFactor).quantity, 0);
      const quote = { ...clone(quoteDraft.value), id, quoteNumber: originalQuote?.quoteNumber || quoteDraft.value.quoteNumber || `Q-${new Date().toISOString().slice(0, 10).replaceAll('-', '')}-${String(Date.now()).slice(-4)}`, customer: customer.name, customerId: customer.id, status: 'quoting', quantity: totalQuantity, grandTotal: quoteTotal.value, unitPrice: null, savedAt: quoteDraft.value.savedAt || new Date().toISOString(), updatedAt: new Date().toISOString(), employee: quoteDraft.value.quoteOwner || state.employee, role: state.activeRole };
      if (editId) { for (const asset of state.assets.filter(item => item.category === '客户')) asset.quotationHistory = (asset.quotationHistory || []).filter(item => item.id !== editId); }
      customer.quotationHistory ||= []; customer.quotationHistory = [...customer.quotationHistory.filter(item => item.id !== id), quote];
      state.savedQuotationDrafts = state.savedQuotationDrafts.filter(item => item.id !== quoteDraft.value.id); logAction(state, editId ? '保存报价修改' : '提交报价', quote.quoteNumber); state.quoteEditorOpen = false; saveState(state); quoteTab.value = 'list';
    };
    const updateQuoteStatus = (quote, status, isDraft = false) => {
      const allowed = () => can('quote.view') && can(status === 'void' ? 'quote.void' : 'quote.confirm') && (isDraft ? status === 'void' && (!quote.status || quote.status === 'draft') : (quote.status || 'quoting') === 'quoting' && ['confirmed', 'void'].includes(status));
      if (!allowed()) return;
      const label = status === 'void' ? '作废' : '确认报价';
      Modal.confirm({
        title: status === 'void' ? '确认作废？' : '确认报价？',
        content: status === 'void' ? '作废后将保留记录，不能继续编辑；如需调整，可复制为新草稿。' : '确认后将锁定报价内容；如需调整，可复制为新草稿。',
        okText: label, cancelText: '取消', okButtonProps: { status: status === 'void' ? 'danger' : 'normal' },
        onOk: () => {
          if (!allowed()) return;
          quote.status = status; quote.updatedAt = new Date().toISOString();
          logAction(state, label, quote.quoteNumber || quote.customer || '报价草稿'); saveState(state);
        }
      });
    };
    let onMaterialCreated;
    const quickAddArchiveMaterial = (item, apply) => {
      if (!can('asset.edit')) return;
      openAssetDialog(null, item.category);
      dialogForm.name = item.name;
      dialogForm.spec = item.spec;
      dialogForm.supplier = item.supplier;
      dialogForm.unit = item.unit;
      dialogForm.usage = item.amount;
      onMaterialCreated = apply;
    };
    const openAssetDialog = (asset = null, category = materialTab.value) => { if (!(can('asset.edit'))) return; onMaterialCreated = undefined; dialogType.value = 'asset'; dialogTitle.value = asset ? `编辑${category}` : `新增${category}`; Object.keys(dialogForm).forEach(key => delete dialogForm[key]); Object.assign(dialogForm, asset ? { ...clone(asset), supplier: defaultSupplier(asset) } : { id: '', category, name: '', spec: '', color: '', unit: '', supplier: '', supplierType: ['面料'], contact: '', contactPhone: '', note: '', active: true }); showDialog.value = true; };
    const saveAsset = () => { if (!(can('asset.edit'))) return; if (!dialogForm.name?.trim()) return;
      if (state.assets.some(asset => asset.id !== dialogForm.id && asset.category === dialogForm.category && asset.name === dialogForm.name.trim()) && ['客户', '供应商'].includes(dialogForm.category)) {
        Message.error('该名称已存在。');
        return;
      }
      backfillAssetRelations(state);
 const { sourceLineId, ...fields } = dialogForm; const copy = { ...fields, name: fields.name.trim() }; if (['面料', '辅料'].includes(copy.category)) copy.supplierId = assetId(state, '供应商', copy.supplier);
      if (copy.id) { const index = state.assets.findIndex(item => item.id === copy.id); if (index >= 0) state.assets[index] = copy; } else { copy.id = newId(copy.category.toUpperCase()); state.assets.unshift(copy); } if (sourceLineId) { const line = quoteDraft.value.styles.flatMap(style => style.lines || []).find(item => item.id === sourceLineId); if (line) chooseMaterial(line, copy); quoteTab.value = 'editor'; } onMaterialCreated?.(copy); onMaterialCreated = undefined; logAction(state, `${dialogTitle.value}：${copy.name}`, copy.name); saveState(state); showDialog.value = false; };
    const toggleAsset = asset => { if (!(can('asset.view') && can('asset.toggle'))) return; asset.active = asset.active === false; logAction(state, `${asset.active ? '启用' : '停用'}资料`, asset.name); saveState(state); };
    const openCustomerDialog = (asset = null) => { materialTab.value = '客户'; openAssetDialog(asset); };
    const openSupplierDialog = (asset = null) => { materialTab.value = '供应商'; openAssetDialog(asset); };
    const openRoleDialog = (role = null) => { if (!(can('role.manage'))) return; dialogType.value = 'role'; dialogTitle.value = role ? '编辑角色' : '新增角色'; Object.keys(dialogForm).forEach(key => delete dialogForm[key]); Object.assign(dialogForm, role ? { ...clone(role), grants: [...roleGrants(role)], originalName: role.name } : { grants: [], name: '', group: '管理层', permissions: [] }); showDialog.value = true; };
    const saveRole = () => {
      if (!can('role.manage')) return;
      const { originalName, ...form } = dialogForm;
      const name = form.name.trim();
      if (!name || state.roles.some(role => role.name === name && role.name !== originalName)) {
        Message.warning('请输入未使用的角色名称。');
        return;
      }
      const role = { ...form, name, grants: [...form.grants] };
      const index = state.roles.findIndex(item => item.name === originalName);
      if (index < 0) state.roles.push(role);
      else {
        state.roles[index] = role;
        for (const employee of state.employees) employee.roles = employee.roles.map(item => item === originalName ? name : item);
        if (state.activeRole === originalName) state.activeRole = name;
      }
      logAction(state, '保存角色', name);
      saveState(state);
      showDialog.value = false;
    };
    const openEmployeeDialog = (employee = null) => { if (!(can('employee.manage'))) return; dialogType.value = 'employee'; dialogTitle.value = employee ? '编辑员工' : '新增员工'; Object.keys(dialogForm).forEach(key => delete dialogForm[key]); Object.assign(dialogForm, employee ? clone(employee) : { name: '', roles: [] }); showDialog.value = true; };
    const saveEmployee = () => { if (!(can('employee.manage'))) return; if (!dialogForm.name?.trim()) return; const index = state.employees.findIndex(item => item.id === dialogForm.id); if (index >= 0) state.employees[index] = { ...dialogForm }; else state.employees.push({ ...dialogForm, id: newId('EMP') }); logAction(state, '保存员工档案', dialogForm.name); saveState(state); showDialog.value = false; };
    const restoreDefaults = async () => { const fresh = await resetToDemoState(); Object.keys(state).forEach(key => delete state[key]); Object.assign(state, fresh); quoteDraft.value = normalizeQuotationDraft(clone(fresh.quotationDraft)); quoteTab.value = 'list'; Message.success('演示数据已恢复'); };
    const printQuote = (quote, styleIds = null) => { const allStyles = quoteStyleList(quote); const selected = styleIds?.length ? allStyles.filter(style => styleIds.includes(style.id)) : allStyles; const root = document.querySelector('#print-root'); root.innerHTML = `<h1>${quote.customer} 报价单 · ${quote.quoteNumber}</h1>${selected.map(style => { const totals = quotationTotals(style, quote.marginFactor); return `<section class="print-style"><h2>${style.style || '未命名款式'}</h2><p>款式编号：${style.styleNumber || '—'}</p>${style.photo ? `<img src="${style.photo}" style="max-width:180px;max-height:240px">` : ''}<p>报价数量：${totals.quantity} 件　单件成本：¥${money(totals.cost)}　报价单价：¥${money(totals.unitPrice)}　总价：¥${money(totals.grandTotal)}</p><table><tr><th>颜色</th><th>尺码/数量</th></tr>${(style.colors || []).map(color => `<tr><td>${color.name}</td><td>${(color.sizes || []).map(row => `${row.size}:${row.quantity}`).join(' · ')}</td></tr>`).join('')}</table></section>`; }).join('')}`; window.print(); };
    const openQuoteDetail = async quote => { if (!(can('quote.view'))) return;
      detailQuote.value = quote;
      const styles = quoteStyleList(quote);
      detailPreviewUrls.value = [];
      detailVisible.value = true;
      const sequence = ++detailPreviewSequence;
      const previews = [];
      for (const style of styles) {
        try {
          const canvas = await renderQuotationPng(quote.customer, quote, style, quotationTotals(style, quote.marginFactor));
          previews.push(canvas.toDataURL('image/png'));
        } catch { previews.push(''); }
      }
      if (sequence === detailPreviewSequence) detailPreviewUrls.value = previews;
    };
    watch(() => route.value, async value => {
      if (!value.startsWith('quotation-preview/')) return;
      const quote = findQuote(decodeURIComponent(value.slice('quotation-preview/'.length)));
      if (quote) await openQuoteDetail(quote);
    }, { immediate: true });
    const openQuoteOutput = (mode, quote = detailQuote.value) => { if (!(can('quote.view') && can('quote.output'))) return;
      if (!quote) return;
      detailQuote.value = quote;
      quoteOutputMode.value = mode;
      quoteOutputStyleIds.value = quoteStyleList(quote).map(style => style.id);
      quoteOutputOpen.value = true;
    };
    const confirmQuoteOutput = async () => { if (!(can('quote.view') && can('quote.output'))) return;
      const quote = detailQuote.value;
      const selected = quoteStyleList(quote).filter(style => quoteOutputStyleIds.value.includes(style.id));
      if (!selected.length) { Message.warning('请至少选择一个款式。'); return; }
      quoteOutputOpen.value = false;
      if (quoteOutputMode.value === 'print') {
        detailVisible.value = false;
        setTimeout(() => printQuote(quote, selected.map(style => style.id)), 120);
        return;
      }
      for (const style of selected) await downloadQuotePng(quote, style);
    };
    const downloadQuotePng = (quote, style) => downloadQuotationPng(quote.customer, quote, style, quotationTotals(style, quote.marginFactor));
    const downloadActiveQuote = () => { if (activeStyle.value) downloadQuotationPng(quoteDraft.value.customer, { quoteNumber: quoteDraft.value.quoteNumber, includesTax: quoteDraft.value.includesTax, includesShipping: quoteDraft.value.includesShipping }, activeStyle.value, styleTotals.value); };
    const currentTitle = computed(() => route.value.startsWith('quotation-samples/') ? '关联打样项目' : route.value.startsWith('sample-orders/') ? '关联大货订单' : route.value.startsWith('bulk-order/') ? '大货订单' : route.value.startsWith('sample-project/') ? '打样项目' : ({ materials: '面料', 'materials/fabric': '面料', 'materials/accessory': '辅料', 'materials/customers': '客户', 'materials/suppliers': '供应商', samples: '打样项目', 'sample-library': '样衣管理', orders: '大货订单', purchases: '采购单', settings: '系统设置', business: '业务模块', 'quotation-management/singles': '报价单', quotations: '报价单', 'settings/roles': '角色管理', 'assets/employees': '员工档案' })[route.value] || route.value.split('/').at(-1));
    return { relatedBulkOrder, bulkItems, bulkStatus, quoteProjectGroups, relatedSampleProject, sampleProjectOrders, routeBulkOrder, findQuote, openNewTab, openQuoteProjects, quoteProjectCount, can, canEditQuote, routeAllowed, activeEmployeeId, changeEmployee, permissionGroups, permissionLabels, roleGrants, employeeGrants, assetStatus, supplierType, relatedMaterialType, assetDetail, assetDetailOpen, assetDetailTab, showAssetDetail, relatedPurchase, relatedMaterials, relatedPurchases, relatedOrders, relatedSamples, defaultSupplier, appliedBusinessFilters, projectStatusFilter, applyBusinessFilters, clearBusinessFilters, orderStatusFilter, sampleTrackingFilter, sampleTrackingStatus, sampleTrackingEditorOpen, sampleTrackingEditor, openSampleTracking, saveSampleTracking, sampleDetailOpen, sampleDetail, openSampleDetail, materialSearchLine, materialSearchOpen, materialSearchQuery, materialSearchCategory, materialMatches, openMaterialSearch, quickAddMaterial, applyQuoteFilters, clearQuoteFilters, navIcons, state, route, query, materialTab, quoteStatus, quoteLink, quoteUpdated, quoteDraft, quoteTab, showDialog, dialogTitle, dialogType, dialogForm, activeRole, customers, suppliers, assetRows, quotationRows, quotations, activeStyle, styleTotals, quoteTotal, quoteQuantity, quoteStyleTotals, quoteStylePreviewUrls, visibleRoles, visibleEmployees, sampleRoundRows, filteredSampleProjects, filteredSampleRounds, nav, money, quoteStyleList, quotationTotals, currentTitle, detailQuote, detailVisible, quoteOutputOpen, quoteOutputMode, quoteOutputStyleIds, detailPreviewUrls, go, openNewQuote, loadQuoteDraft, editQuote, copyQuote, openQuoteDetail, openQuoteOutput, confirmQuoteOutput, addStyle, ensureStyleNumber, importStyleFiles, deleteStyle, replaceStylePhoto, removeStylePhoto, quoteSizePresets, sizePresetsOpen, selectSizePreset, sizeRangeInput, colorNamesInput, matrixError, matrixSizes, namedColors, previewMatrix, applyMatrix, focusColors, removeColor, colorQuantity, costCategories, costLines, addCost, removeCost, chooseMaterial, markTemporaryMaterial, makeArchiveFromLine, saveQuoteDraft, submitQuote, updateQuoteStatus, openAssetDialog, quickAddArchiveMaterial, openCustomerDialog, openSupplierDialog, saveAsset, toggleAsset, openRoleDialog, openEmployeeDialog, saveEmployee, restoreDefaults, chooseMaterial, printQuote, downloadActiveQuote, downloadQuotePng };
  },
  template: `
  <div class="vue-workbench"><aside class="vue-sidebar"><a class="vue-brand" href="#quotation-management/singles"><img src="/images/aopin-logo.png" alt="奥拼"/><span>奥拼服饰</span></a><nav v-for="group in ['业务模块','资料','系统设置']" :key="group"><strong>{{ group }}</strong><a v-for="item in nav.filter(entry => entry.group === group)" :key="item.title" :href="item.href" :class="{ active: item.href === '#' + route || (item.title === '报价单' && route.startsWith('quotation')) || (item.title === '打样项目' && route.startsWith('sample-project/')) || (item.href.startsWith('#materials/') && route.startsWith(item.href)) }"><component :is="navIcons[item.title]" aria-hidden="true"/><span>{{ item.title }}</span></a></nav><DemoAccountPanel :employee="state.employee" :active-role="activeRole" :employee-id="activeEmployeeId" :employees="state.employees" @change-employee="changeEmployee"/></aside>
  <main class="vue-content"><header class="vue-topbar">{{ currentTitle }}</header>
  <a-modal v-model:visible="sampleDetailOpen" modal-class="workbench-modal sample-detail-modal" :title="'样衣详情 · '+(sampleDetail.round.name||'')" :footer="false" width="900px"><template v-if="sampleDetail.round.id"><div class="sample-detail-overview"><div class="sample-detail-photos"><img v-for="file in (sampleDetail.round.works?.sample?.attachments || []).filter(file => file.type?.startsWith('image/') && file.data)" :key="file.id" :src="file.data" :alt="file.name"/><span v-if="!(sampleDetail.round.works?.sample?.attachments || []).some(file => file.type?.startsWith('image/') && file.data)">暂无样衣照片</span></div><div><a-descriptions :column="3" bordered><a-descriptions-item label="所属项目">{{sampleDetail.project.name}}</a-descriptions-item><a-descriptions-item label="客户">{{sampleDetail.project.customer}}</a-descriptions-item><a-descriptions-item label="轮次编号">{{sampleDetail.round.id}}</a-descriptions-item><a-descriptions-item label="寄样状态">{{sampleTrackingStatus(sampleDetail.round)}}</a-descriptions-item><a-descriptions-item label="客户反馈">{{sampleDetail.round.tracking?.feedback||'—'}}</a-descriptions-item><a-descriptions-item label="产前样">{{sampleDetail.round.isPreproductionSample?'是':'否'}}</a-descriptions-item></a-descriptions></div></div><div class="sample-detail-work-grid"><a-card v-for="work in [{key:'craft',label:'工艺资料'},{key:'pattern',label:'版型与尺寸'},{key:'materials',label:'物料清单及附件'}]" :key="work.key" :title="work.label"><template #extra><span class="sample-work-status">{{sampleDetail.round.works?.[work.key]?.status||'待处理'}}</span></template><p class="sample-work-content">{{sampleDetail.round.works?.[work.key]?.content||'暂无文字资料'}}</p><div v-if="work.key==='materials'&&sampleDetail.round.works?.materials?.bomItems?.length" class="sample-detail-bom"><div v-for="item in sampleDetail.round.works.materials.bomItems" :key="item.id||item.name" class="sample-detail-bom-row"><strong>{{item.name||'未命名物料'}}</strong><span>{{item.category||'—'}} · {{item.spec||'规格待补'}}</span><span>{{item.amount||'—'}} {{item.unit||''}}</span></div></div><div v-if="sampleDetail.round.works?.[work.key]?.attachments?.length" class="sample-detail-files"><a v-for="file in sampleDetail.round.works[work.key].attachments" :key="file.id||file.name" :href="file.data" target="_blank" rel="noreferrer" :title="file.name"><img v-if="file.type?.startsWith('image/')" :src="file.data" :alt="file.name"/><span v-else class="sample-detail-file-icon">{{file.type?.includes('pdf')?'PDF':'文件'}}</span><small>{{file.name}}</small></a></div><p v-else class="sample-detail-empty">暂无附件</p></a-card></div><div class="sample-detail-feedback" v-if="sampleDetail.round.works?.sample?.content"><strong>样衣结果</strong><p>{{sampleDetail.round.works.sample.content}}</p></div><div class="sample-detail-feedback" v-if="sampleDetail.round.tracking?.note"><strong>跟进备注</strong><p>{{sampleDetail.round.tracking.note}}</p></div></template></a-modal>
  <a-modal v-model:visible="sampleTrackingEditorOpen" modal-class="workbench-modal sample-tracking-modal" title="登记样衣跟进" :footer="false"><div class="sample-tracking-context">{{sampleTrackingEditor.name}}</div><a-form layout="vertical"><a-form-item label="寄样跟进状态"><a-select v-model="sampleTrackingEditor.status"><a-option v-for="status in ['待寄样','待客户确认','已反馈','无需反馈']" :key="status">{{status}}</a-option></a-select></a-form-item><a-form-item label="客户反馈"><a-textarea v-model="sampleTrackingEditor.feedback" placeholder="记录客户意见（选填）" :auto-size="{minRows: 3, maxRows: 6}"/></a-form-item></a-form><div class="purchase-edit-actions"><a-button @click="sampleTrackingEditorOpen=false">取消</a-button><a-button type="primary" @click="saveSampleTracking">保存</a-button></div></a-modal>
  <a-empty v-if="!routeAllowed" description="当前员工无权查看此页面"/>
  <SampleProjectsModule v-if="routeAllowed && (route==='samples' || route.startsWith('sample-project/'))" :state="state" @create-material="quickAddArchiveMaterial" :project-id="route.startsWith('sample-project/')?route.slice('sample-project/'.length):''"/>
  <section v-if="routeAllowed && route==='sample-library'" class="business-module-panel vue-module-page list-module-page sample-library-page">
    <div class="vue-page-toolbar business-filter-toolbar"><div class="business-filter-main"><a-input v-model="query" allow-clear placeholder="搜索客户、名称、编号、位置或大货订单号" @press-enter="applyBusinessFilters"/><a-select v-model="sampleTrackingFilter" aria-label="样衣跟进状态"><a-option v-for="status in ['全部样衣','待寄样','待客户确认','已反馈','无需反馈']" :key="status">{{status}}</a-option></a-select><a-button type="outline" @click="applyBusinessFilters">查询</a-button><a-button type="text" @click="clearBusinessFilters">清空</a-button></div></div>
    <div class="business-card-grid sample-library-card-grid"><article v-for="round in filteredSampleRounds" :key="round.projectId + round.id" class="business-image-card sample-library-card" tabindex="0" role="button" :aria-label="'查看样衣详情：'+(round.name||'样衣轮次')+'，'+round.projectName+'，'+round.customer" @click="openSampleDetail(round)" @keydown.enter.prevent="openSampleDetail(round)" @keydown.space.prevent="openSampleDetail(round)"><div class="business-card-image"><img v-if="round.cover || round.photo" :src="round.cover || round.photo" :alt="round.name"/><icon-skin v-else/><span class="business-stage-tag">{{sampleTrackingStatus(round)}}</span></div><div class="sample-card-footer"><div class="sample-card-first-row"><strong class="business-card-title">{{round.name || '样衣轮次'}}</strong><a-dropdown trigger="click"><a-button type="text" size="small" aria-label="样衣操作" @click.stop>操作 <icon-down/></a-button><template #content><a-doption @click.stop="openSampleDetail(round)">查看详情</a-doption><a-doption @click.stop="openSampleTracking(round)">登记跟进</a-doption></template></a-dropdown></div><span class="business-card-customer">{{round.projectName}} · {{round.customer || '客户待填写'}}</span><div class="sample-card-status-row"><span>{{round.tracking?.location ? '存放：'+round.tracking.location : '存放位置待登记'}}</span><span v-if="sampleTrackingStatus(round)==='已反馈'">反馈：{{round.tracking?.feedback || '待登记'}}</span><span v-else-if="round.isPreproductionSample" class="preproduction-label">产前样</span></div></div></article><a-empty v-if="!filteredSampleRounds.length" description="暂无已完成的实物样衣"/></div>
  </section>

  <BulkOrders v-if="routeAllowed && (route==='orders' || route.startsWith('bulk-order/'))" :key="activeEmployeeId + '-' + route" :entry="routeBulkOrder" @close="location.hash='#orders'" :state="state"/>
  <BulkOrders v-if="relatedBulkOrder && can('order.view')" :state="state" :entry="relatedBulkOrder" @close="relatedBulkOrder=null"/>

  <PurchaseOrdersModule v-if="routeAllowed && route==='purchases'" :state="state" @create-material="quickAddArchiveMaterial"/>
  <section v-if="routeAllowed && route.startsWith('quotation') && !route.startsWith('quotation-preview/')" class="vue-module-page quote-module-page"><h1 class="sr-only">报价单</h1><div class="vue-page-toolbar"><div v-if="quoteTab === 'list' || !canEditQuote()" class="quote-list-filters"><a-input v-model="query" allow-clear placeholder="搜索客户、款式、报价单号或款式编号" @press-enter="applyQuoteFilters"/><a-select v-model="quoteStatus" aria-label="报价状态"><a-option value="all">全部状态</a-option><a-option value="draft">草稿</a-option><a-option value="quoting">报价中</a-option><a-option value="confirmed">已确认</a-option><a-option value="void">已作废</a-option></a-select><a-select v-model="quoteLink" aria-label="后续关联"><a-option value="all">全部关联</a-option><a-option value="none">未关联</a-option><a-option value="sample">已关联打样</a-option><a-option value="production">已关联生产</a-option></a-select><a-select v-model="quoteUpdated" aria-label="更新时间"><a-option value="all">全部时间</a-option><a-option value="7">最近 7 天</a-option><a-option value="30">最近 30 天</a-option></a-select><a-button type="outline" @click="applyQuoteFilters">查询</a-button><a-button type="text" @click="clearQuoteFilters">清空筛选</a-button></div><a-button v-if="quoteTab === 'list' && canEditQuote()" type="primary" @click="openNewQuote">新建报价单</a-button><template v-else-if="canEditQuote()"><a-button type="text" @click="state.quoteEditorOpen = false; quoteTab = 'list'">返回列表</a-button><a-space class="quote-editor-actions"><a-button v-if="!quoteDraft.editQuoteId" class="secondary-action" @click="saveQuoteDraft">保存草稿</a-button><a-button type="primary" @click="submitQuote">{{ quoteDraft.editQuoteId ? '保存修改' : '提交报价' }}</a-button></a-space></template></div>
  <template v-if="quoteTab === 'list' || !canEditQuote()"><div v-if="quotationRows.length" class="quote-card-grid"><article v-for="row in quotationRows" :key="row.type + (row.saved?.id || row.quote?.id)" class="vue-quote-card"><button class="quote-preview" :aria-label="row.type === 'draft' ? '继续编辑报价草稿' : '查看报价单详情'" @click="row.type === 'draft' ? loadQuoteDraft(row.saved) : openQuoteDetail(row.quote)"><span class="quote-status" :class="row.type === 'draft' ? 'draft' : row.quote.status || 'quoting'">{{ row.type === 'draft' ? '草稿' : ({ quoting: '报价中', confirmed: '已确认', void: '已作废' }[row.quote.status || 'quoting']) }}</span><span class="quote-collage" :class="'count-' + Math.min(4, quoteStyleList(row.saved || row.quote).length)"><span v-for="(style, index) in quoteStyleList(row.saved || row.quote).slice(0, 4)" :key="style.id || index" class="quote-collage-cell"><img v-if="style.photo" :src="style.photo" :alt="style.style || '款式图片'"/><span v-else class="quote-photo-empty"><icon-skin/><span>{{ style.style || '暂无款式图片' }}</span></span><span v-if="index === 3 && quoteStyleList(row.saved || row.quote).length > 4" class="quote-more-styles">另有 {{ quoteStyleList(row.saved || row.quote).length - 4 }} 款</span></span></span></button><div class="quote-card-footer"><div class="quote-card-copy"><strong class="quote-record-link" role="button" tabindex="0" @click="row.type === 'draft' ? loadQuoteDraft(row.saved) : openQuoteDetail(row.quote)" @keydown.enter.prevent="row.type === 'draft' ? loadQuoteDraft(row.saved) : openQuoteDetail(row.quote)" @keydown.space.prevent="row.type === 'draft' ? loadQuoteDraft(row.saved) : openQuoteDetail(row.quote)" :title="row.type === 'draft' ? '报价草稿' : row.quote.quoteNumber">{{ row.type === 'draft' ? '报价草稿' : row.quote.quoteNumber || row.quote.style || '报价草稿' }}</strong><small class="quote-card-customer" :title="row.customer">{{ row.customer }}</small><span class="quote-card-meta"><span>{{ quoteStyleList(row.saved || row.quote).length }} 款</span><strong v-if="row.type !== 'draft'">¥{{ money(row.quote.grandTotal) }}</strong><span v-else>未提交</span></span></div><a-dropdown trigger="click"><a-button type="text" size="small" aria-label="报价单操作">操作 <icon-down/></a-button><template #content><a-doption v-if="row.type === 'draft' && canEditQuote()" @click="loadQuoteDraft(row.saved)">继续编辑</a-doption><a-doption v-else-if="row.quote && canEditQuote() && (row.quote.status || 'quoting') === 'quoting'" @click="editQuote(row)">编辑</a-doption><a-doption v-if="canEditQuote()" @click="copyQuote(row.saved || row.quote)">复制</a-doption><a-doption v-if="row.type !== 'draft' && can('quote.output')" @click="openQuoteDetail(row.quote)">打印 / 下载</a-doption><a-doption v-if="row.type !== 'draft' && can('sample.view')" @click="openQuoteProjects(row.quote)">查看打样项目<span v-if="quoteProjectCount(row.quote)"> · {{quoteProjectCount(row.quote)}}</span></a-doption><a-doption v-if="can('quote.confirm') && row.type !== 'draft' && (row.quote.status || 'quoting') === 'quoting'" @click="updateQuoteStatus(row.quote, 'confirmed')">确认报价</a-doption><template v-if="can('quote.void') && (row.type === 'draft' || (row.quote.status || 'quoting') === 'quoting')"><a-divider :margin="4"/><a-doption class="quote-void-action" @click="updateQuoteStatus(row.saved || row.quote, 'void', row.type === 'draft')">作废</a-doption></template></template></a-dropdown></div></article></div><a-empty v-else description="暂无符合条件的报价单"><a-button v-if="canEditQuote()" type="primary" @click="openNewQuote">新建报价单</a-button></a-empty></template>
  <div v-else class="quote-editor"><div class="quote-editor-main"><a-card title="客户信息"><a-form :model="quoteDraft" layout="vertical"><a-grid :cols="4" :col-gap="16"><a-grid-item><a-form-item label="客户"><a-auto-complete v-model="quoteDraft.customer" :data="customers.filter(item => item.active !== false).map(item => item.name)" placeholder="搜索或输入客户" allow-clear/></a-form-item></a-grid-item><a-grid-item><a-form-item label="联系人"><a-input v-model="quoteDraft.contact"/></a-form-item></a-grid-item><a-grid-item><a-form-item label="联系方式"><a-input v-model="quoteDraft.contactPhone"/></a-form-item></a-grid-item><a-grid-item><a-form-item label="报价负责人"><a-input v-model="quoteDraft.quoteOwner"/></a-form-item></a-grid-item></a-grid></a-form></a-card>
  <a-card title="报价款式"><template #extra><a-space><a-button class="secondary-action" @click="addStyle">空白款式</a-button><label class="local-image-upload">导入款式图片<input type="file" accept="image/*" multiple @change="importStyleFiles"/></label></a-space></template><div class="quote-style-grid"><article v-for="(style,index) in quoteDraft.styles" :key="style.id" class="vue-style-card" :class="{active:style.id===quoteDraft.activeStyleId, 'has-photo':!!style.photo}"><button class="style-select" @click="quoteDraft.activeStyleId=style.id" :aria-label="'编辑款式 ' + (style.style || index + 1)"><span class="vue-style-photo"><img v-if="style.photo" :src="style.photo" :alt="style.style || '款式图片'"/><span v-else class="style-photo-placeholder"><icon-skin/><span>上传图片</span></span><label v-if="!style.photo" class="style-photo-upload" :aria-label="'上传图片 ' + (style.style || index + 1)" @click.stop><input type="file" accept="image/*" :aria-label="'上传图片 ' + (style.style || index + 1)" @click.stop @change="replaceStylePhoto($event, style)"/></label><span v-if="style.photo" class="style-photo-hover-actions"><label class="style-photo-hover-button">更换<input type="file" accept="image/*" :aria-label="'更换图片 ' + (style.style || index + 1)" @click.stop @change="replaceStylePhoto($event, style)"/></label><button class="style-photo-hover-button" @click.stop="removeStylePhoto(style)">删除</button></span></span><span class="style-select-copy"><strong>{{ style.style || ('款式 ' + String(index+1).padStart(2,'0')) }}</strong><span class="style-select-meta"><span class="style-select-metric"><span>数量</span><strong>{{ quoteStyleTotals(style).quantity }} 件</strong></span><span class="style-select-metric"><span>单价</span><strong>¥{{ money(quoteStyleTotals(style).unitPrice) }}</strong></span><span class="style-select-metric"><span>合计</span><strong>¥{{ money(quoteStyleTotals(style).grandTotal) }}</strong></span></span></span></button><button v-if="quoteDraft.styles.length > 1" class="style-remove" :aria-label="'删除款式 ' + (style.style || index + 1)" @click="deleteStyle(style)">×</button></article></div></a-card>
  <template v-if="activeStyle">
  <a-card class="quote-current-style" title="当前款式"><div class="quote-simple-fields"><label class="quote-field">款式名称<input v-model="activeStyle.style" placeholder="输入款式名称"/></label><label class="quote-field">款式编号<input :value="activeStyle.styleNumber" placeholder="自动生成" readonly/></label></div></a-card>
  <a-card class="quote-quantity-panel" title="颜色与尺码"><template #extra><label class="quote-mode-control"><a-switch v-model="activeStyle.quantityMode" checked-value="total" unchecked-value="matrix" size="small"/>总数报价</label></template>
    <label v-if="activeStyle.quantityMode==='total'" class="quote-field quote-total-field">报价总件数<input type="number" v-model.number="activeStyle.totalQuantity" min="1" step="1" placeholder="输入总件数"/></label>
    <template v-else><div class="quote-simple-fields"><label class="quote-field">尺码范围<a-popover v-model:popup-visible="sizePresetsOpen" trigger="click" position="bl" :show-arrow="false" content-class="quote-size-presets-popover"><input v-model="sizeRangeInput" placeholder="选择推荐或输入，如 110–170" :aria-invalid="!!matrixError" aria-label="尺码范围" @input="previewMatrix" @compositionend="previewMatrix" @change="applyMatrix()" @keydown.enter.prevent="applyMatrix(); sizePresetsOpen = false" @keydown.esc="sizePresetsOpen = false"/><template #content><div class="quote-size-presets"><button v-for="preset in quoteSizePresets" :key="preset.label" type="button" @mousedown.prevent @click="selectSizePreset(preset)"><span><strong>{{ preset.label }}</strong><b>{{ preset.range.replace('/5', '') }}</b></span><small v-if="preset.range.includes('/5')">每 5cm</small><small v-else-if="preset.label === '小学校服'">每 10cm</small></button></div></template></a-popover></label><label class="quote-field">颜色<input id="quote-color-names" v-model="colorNamesInput" placeholder="如 红色、蓝色" @input="previewMatrix" @compositionend="previewMatrix" @change="applyMatrix()" @keydown.enter.prevent="applyMatrix()"/></label></div><p class="quote-field-help">多个颜色用顿号或逗号分隔，填写后自动生成表格，也可按回车确认</p><p v-if="matrixError" class="quote-field-error" role="alert">{{ matrixError }}</p>
    <div v-if="matrixSizes.length && namedColors.length" class="quote-editor-table-scroll"><table class="quote-matrix-table"><thead><tr><th scope="col">尺码</th><th v-for="color in namedColors" :key="color.name" scope="col"><span>{{ color.name }}</span><button class="quote-inline-action" :aria-label="'删除颜色 ' + color.name" @click="removeColor(color)">×</button></th><th><button class="quote-inline-action" aria-label="添加颜色" title="添加颜色" @click="focusColors">＋</button></th></tr></thead><tbody><tr v-for="(size,index) in matrixSizes" :key="size"><th scope="row">{{ size }}</th><td v-for="color in namedColors" :key="color.name"><input type="number" v-model.number="color.sizes[index].quantity" min="0" step="1" placeholder="0" :aria-label="color.name + ' ' + size + ' 数量'"/></td><td></td></tr></tbody><tfoot><tr><th scope="row">小计（件）</th><td v-for="color in namedColors" :key="color.name">{{ colorQuantity(color) }}</td><td></td></tr></tfoot></table></div><p v-else class="quote-matrix-empty">填写尺码范围和颜色后，自动生成数量表格</p><p v-if="namedColors.length" class="quote-quantity-count">{{ namedColors.length }} 色 · 共 {{ styleTotals.quantity }} 件</p></template>
  </a-card>
  <a-card class="quote-cost-panel" title="单件成本明细"><div class="quote-editor-table-scroll"><table class="quote-cost-table"><colgroup><col style="width:96px"/><col/><col style="width:15%"/><col style="width:15%"/><col style="width:15%"/><col style="width:32px"/></colgroup><thead><tr><th>分类</th><th>成本项</th><th>单价</th><th>用量</th><th>小计</th><th><span class="sr-only">操作</span></th></tr></thead>
  <tbody v-for="category in costCategories" :key="category"><tr v-for="(line,index) in costLines(category)" :key="line.id"><th v-if="index===0" :rowspan="costLines(category).length" scope="rowgroup" class="quote-cost-category"><div>{{ category }}<button class="quote-inline-action" :aria-label="'添加' + category + '成本项'" @click="addCost(category)">＋</button></div><small v-if="costLines(category).length > 1">合计 {{ money(styleTotals.totals[category]) }}</small></th><td><MaterialNameInput v-model="line.name" :category="category" :assets="state.assets" @create="quickAddMaterial(line)"/></td><td><input type="number" v-model.number="line.unitPrice" min="0" step="0.01" placeholder="0.00" :aria-label="category + '单价'"/></td><td><input type="number" v-model.number="line.usage" min="0" step="0.0001" placeholder="0" :aria-label="category + '用量'"/></td><td class="quote-numeric">{{ money((Number(line.unitPrice)||0)*(Number(line.usage)||0)) }}</td><td><button class="quote-inline-action" :aria-label="'删除' + category + '成本项'" @click="removeCost(line)">×</button></td></tr><tr v-if="!costLines(category).length"><th scope="row" class="quote-cost-category"><div>{{ category }}<button class="quote-inline-action" :aria-label="'添加' + category + '成本项'" @click="addCost(category)">＋</button></div></th><td colspan="3"></td><td class="quote-numeric">0.00</td><td></td></tr></tbody>
  <tbody v-for="category in ['工价','管理费']" :key="category"><tr><th scope="row">{{ category }}</th><td colspan="3"></td><td><input type="number" v-model.number="activeStyle.fixedCosts[category]" min="0" step="0.01" placeholder="0.00" :aria-label="category + '金额'"/></td><td></td></tr></tbody></table></div><div class="quote-cost-summary"><div><span>合计</span><strong>¥{{ money(styleTotals.cost) }}</strong></div><div><span>报价</span><strong>¥{{ money(styleTotals.unitPrice) }}</strong></div></div></a-card>
  </template></div><aside class="quote-live"><a-card title="实时报价"><dl class="quote-metric-list"><div><dt>款数</dt><dd>{{ quoteDraft.styles.length }}<small>款</small></dd></div><div><dt>总件数</dt><dd>{{ quoteQuantity }}<small>件</small></dd></div></dl><div class="quote-global-settings"><div class="quote-settings-row"><label class="quote-field quote-factor-field">报价系数<input type="number" v-model.number="quoteDraft.marginFactor" min="0.01" max="1" step="0.01" placeholder="0.80"/></label></div><a-space :size="20"><a-checkbox v-model="quoteDraft.includesTax">含税</a-checkbox><a-checkbox v-model="quoteDraft.includesShipping">含运</a-checkbox></a-space></div><div class="quote-order-total"><span>整单合计</span><strong>¥{{ money(quoteTotal) }}</strong></div></a-card><a-card title="客户版汇总预览" class="quote-client-preview-card"><div class="quote-summary-pages"><div class="quote-summary-fit" v-fit-preview><article class="quote-summary-sheet"><header><span>奥拼服饰<span v-if="quoteDraft.customer"> × {{ quoteDraft.customer }}</span></span><div><h3>汇总报价单</h3><small>{{ quoteDraft.quoteNumber || '报价单号待生成' }}</small></div></header><table><thead><tr><th>款式</th><th>件数</th><th>单价</th><th>金额</th></tr></thead><tbody><tr v-for="(style,index) in quoteDraft.styles" :key="style.id"><th>{{ style.style || ('款式 ' + String(index+1).padStart(2,'0')) }}<small>{{ style.styleNumber || '' }}</small></th><td>{{ quoteStyleTotals(style).quantity }}</td><td>¥{{ money(quoteStyleTotals(style).unitPrice) }}</td><td>¥{{ money(quoteStyleTotals(style).grandTotal) }}</td></tr></tbody><tfoot><tr><th>合计</th><td>{{ quoteQuantity }}</td><td></td><td>¥{{ money(quoteTotal) }}</td></tr></tfoot></table></article></div><img v-for="(preview,index) in quoteStylePreviewUrls" :key="quoteDraft.styles[index]?.id || index" class="quote-summary-style-sheet" :src="preview" :alt="'汇总报价单 · ' + (quoteDraft.styles[index]?.style || '款式')"/><a-empty v-if="!quoteStylePreviewUrls.length" description="正在生成款式明细"/></div></a-card></aside></div></section>
  <section v-if="routeAllowed && route.startsWith('quotation-samples/')" class="vue-module-page list-module-page">
    <div class="vue-page-toolbar"><a-button type="text" @click="location.hash='#quotation-management/singles'">返回报价单</a-button><strong>{{findQuote(decodeURIComponent(route.slice('quotation-samples/'.length)))?.quoteNumber}}</strong><span>关联打样项目</span></div>
    <div v-for="group in quoteProjectGroups" :key="group.style.id" class="related-business-group">
      <header><img v-if="group.style.photo" :src="group.style.photo" :alt="group.style.style"/><div><strong>{{group.style.style || group.style.name}}</strong><small>{{group.style.styleNumber || '—'}}</small></div><span>{{group.projects.length ? group.projects.length+' 个打样项目' : '未创建打样'}}</span></header>
      <a-table v-if="group.projects.length" :data="group.projects" row-key="id" :pagination="false" :columns="[{title:'项目编号',slotName:'id'},{title:'项目状态',dataIndex:'status'},{title:'轮次数',slotName:'rounds'},{title:'产前样',slotName:'pre'}]">
        <template #id="{record}"><a-button type="text" @click="openNewTab('#sample-project/'+encodeURIComponent(record.id))">{{record.id}}</a-button></template><template #rounds="{record}">{{record.rounds?.length || 0}}</template><template #pre="{record}">{{record.rounds?.find(round=>round.id===record.preproductionRoundId)?.name || '—'}}</template>
      </a-table>
    </div>
  </section>
  <section v-if="routeAllowed && route.startsWith('sample-orders/')" class="vue-module-page list-module-page">
    <div class="vue-page-toolbar"><a-button type="text" @click="location.hash='#sample-project/'+encodeURIComponent(relatedSampleProject?.id || '')">返回打样项目</a-button><strong>{{relatedSampleProject?.name}}</strong><span>引用该项目产前样的大货订单</span></div>
    <a-table :data="sampleProjectOrders" row-key="id" :pagination="{pageSize:10}" :columns="[{title:'订单编号',slotName:'id'},{title:'客户',dataIndex:'customer'},{title:'下单日期',slotName:'date'},{title:'款式数',slotName:'count'},{title:'状态',slotName:'status'}]">
      <template #id="{record}"><a-button type="text" @click="openNewTab('#bulk-order/'+encodeURIComponent(record.id))">{{record.id}}</a-button></template><template #date="{record}">{{record.date || record.createdAt?.slice(0,10) || '—'}}</template><template #count="{record}">{{bulkItems(record).length}}</template><template #status="{record}">{{bulkStatus(record)}}</template>
    </a-table><a-empty v-if="!sampleProjectOrders.length" description="暂无大货订单"/>
  </section>
  <section v-else-if="routeAllowed && route.startsWith('materials')" class="vue-module-page list-module-page">
    <div class="vue-page-toolbar business-filter-toolbar">
      <div class="business-filter-main">
        <a-input v-model="query" allow-clear :placeholder="['客户','供应商'].includes(materialTab) ? '搜索名称、联系人或电话' : '搜索名称、规格、颜色或默认供应商'"/>
        <a-select v-model="assetStatus" aria-label="资料状态"><a-option value="">全部状态</a-option><a-option value="active">使用中</a-option><a-option value="disabled">已停用</a-option></a-select>
        <a-select v-if="materialTab==='供应商'" v-model="supplierType" aria-label="供应类型"><a-option value="">全部类型</a-option><a-option>面料</a-option><a-option>辅料</a-option></a-select>
      </div>
      <a-button v-if="can('asset.edit')" type="primary" @click="openAssetDialog(null, materialTab)">新增{{materialTab}}</a-button>
    </div>
    <a-table :key="materialTab" :data="assetRows" row-key="id" :pagination="{pageSize:10}">
      <template #columns>
        <a-table-column title="名称"><template #cell="{record}"><a-button type="text" @click="['客户','供应商'].includes(materialTab) ? showAssetDetail(record) : openAssetDialog(record)">{{record.name}}</a-button></template></a-table-column>
        <template v-if="['客户','供应商'].includes(materialTab)">
          <a-table-column v-if="materialTab==='供应商'" title="供应类型"><template #cell="{record}">{{record.supplierType?.join('、') || '—'}}</template></a-table-column>
          <a-table-column title="联系人" data-index="contact"/><a-table-column title="联系方式" data-index="contactPhone"/>
        </template>
        <template v-else>
          <a-table-column title="规格" data-index="spec"/><a-table-column title="颜色" data-index="color"/><a-table-column title="单位" data-index="unit"/>
          <a-table-column title="默认供应商"><template #cell="{record}">{{defaultSupplier(record) || '—'}}</template></a-table-column>
        </template>
        <a-table-column title="状态"><template #cell="{record}"><a-tag :color="record.active===false?'gray':'green'">{{record.active===false?'已停用':'使用中'}}</a-tag></template></a-table-column>
        <a-table-column title="操作"><template #cell="{record}"><a-button v-if="can('asset.toggle')" type="text" @click="toggleAsset(record)">{{record.active===false?'启用':'停用'}}</a-button></template></a-table-column>
      </template>
    </a-table>
  </section>
  <section v-else-if="routeAllowed && route==='settings'" class="vue-module-page list-module-page"><a-empty description="请从左侧选择系统设置项目"/></section><section v-else-if="routeAllowed && route==='settings/roles'" class="vue-module-page list-module-page"><div class="vue-page-toolbar"><a-input v-model="query" placeholder="搜索角色"/><a-button type="primary" @click="openRoleDialog()">新增角色</a-button></div><a-table :data="visibleRoles" :columns="[{title:'角色名称',dataIndex:'name'},{title:'分组',dataIndex:'group'},{title:'操作权限',slotName:'permissions'},{title:'操作',slotName:'actions'}]"><template #permissions="{record}">{{roleGrants(record).map(key => permissionLabels[key]).join('、') || '—'}}</template><template #actions="{record}"><a-button type="text" @click="openRoleDialog(record)">编辑</a-button></template></a-table></section><section v-else-if="routeAllowed && route==='assets/employees'" class="vue-module-page list-module-page"><div class="vue-page-toolbar"><a-input v-model="query" placeholder="搜索员工或角色"/><a-button type="primary" @click="openEmployeeDialog()">新增员工</a-button></div><a-table :data="visibleEmployees" :columns="[{title:'员工姓名',dataIndex:'name'},{title:'角色',slotName:'roles'},{title:'操作',slotName:'actions'}]"><template #roles="{record}">{{record.roles.join('、')}}</template><template #actions="{record}"><a-button type="text" @click="openEmployeeDialog(record)">编辑</a-button></template></a-table></section>

  <a-modal v-model:visible="assetDetailOpen" modal-class="workbench-modal asset-detail-modal" :width="900" :title="assetDetail?.name" :footer="false">
    <template v-if="assetDetail">
      <div class="asset-detail-actions"><a-button v-if="can('asset.edit')" @click="openAssetDialog(assetDetail, assetDetail.category)">编辑资料</a-button></div>
      <a-tabs v-model:active-key="assetDetailTab">
        <a-tab-pane key="base" title="基础资料">
          <a-descriptions :column="2" bordered>
            <a-descriptions-item label="联系人">{{assetDetail.contact || '—'}}</a-descriptions-item>
            <a-descriptions-item label="联系方式">{{assetDetail.contactPhone || '—'}}</a-descriptions-item>
            <a-descriptions-item label="状态">{{assetDetail.active===false?'已停用':'使用中'}}</a-descriptions-item>
            <a-descriptions-item v-if="assetDetail.category==='供应商'" label="供应类型">{{assetDetail.supplierType?.join('、') || '—'}}</a-descriptions-item>
            <a-descriptions-item label="备注">{{assetDetail.note || '—'}}</a-descriptions-item>
          </a-descriptions>
        </a-tab-pane>
        <template v-if="assetDetail.category==='客户'">
          <a-tab-pane v-if="can('quote.view')" key="quotes" title="报价单">
            <a-table :data="assetDetail.quotationHistory || []" row-key="id" :pagination="{pageSize:8}" :columns="[{title:'报价单号',slotName:'id'},{title:'款数',slotName:'count'},{title:'金额',slotName:'amount'},{title:'状态',slotName:'status'}]">
              <template #id="{record}"><a-button type="text" @click="openNewTab('#quotation-preview/'+encodeURIComponent(record.id))">{{record.quoteNumber || record.id}}</a-button></template>
              <template #count="{record}">{{quoteStyleList(record).length}}</template>
              <template #amount="{record}">{{record.grandTotal == null ? '—' : '¥'+money(record.grandTotal)}}</template>
              <template #status="{record}">{{({confirmed:'已确认',void:'已作废',draft:'草稿'})[record.status] || '报价中'}}</template>
            </a-table>
          </a-tab-pane>
          <a-tab-pane v-if="can('library.view')" key="samples" title="样衣">
            <a-table :data="relatedSamples" :pagination="{pageSize:8}" :columns="[{title:'照片',slotName:'photo'},{title:'款式 / 轮次',slotName:'name'},{title:'寄样状态',slotName:'status'},{title:'产前样',slotName:'flag'}]">
              <template #photo="{record}"><img v-if="record.cover" class="asset-sample-photo" :src="record.cover" alt="样衣照片"/><span v-else>—</span></template>
              <template #name="{record}"><a-button type="text" @click="openSampleDetail(record)">{{record.projectName}} · {{record.name}}</a-button></template>
              <template #status="{record}">{{sampleTrackingStatus(record)}}</template>
              <template #flag="{record}">{{record.isPreproductionSample?'是':'—'}}</template>
            </a-table>
          </a-tab-pane>
          <a-tab-pane v-if="can('order.view')" key="orders" title="大货订单">
            <a-table :data="relatedOrders" row-key="id" :pagination="{pageSize:8}" :columns="[{title:'单号',slotName:'id'},{title:'款式',dataIndex:'name'},{title:'数量',dataIndex:'quantity'},{title:'状态',slotName:'bulkStatus'}]">
              <template #id="{record}"><a-button type="text" @click="relatedBulkOrder=record">{{record.id}}</a-button></template><template #bulkStatus="{record}">{{bulkStatus(record)}}</template>
            </a-table>
          </a-tab-pane>
        </template>
        <template v-else>
          <a-tab-pane key="materials" title="面辅料">
            <a-radio-group v-model="relatedMaterialType" type="button" class="asset-material-filter"><a-radio value="">全部</a-radio><a-radio value="面料">面料</a-radio><a-radio value="辅料">辅料</a-radio></a-radio-group>
            <a-table :data="relatedMaterials" row-key="id" :pagination="{pageSize:8}" :columns="[{title:'类别',dataIndex:'category'},{title:'名称',slotName:'name'},{title:'规格',dataIndex:'spec'},{title:'单位',dataIndex:'unit'}]">
              <template #name="{record}"><a-button type="text" @click="openAssetDialog(record, record.category)">{{record.name}}</a-button></template>
            </a-table>
          </a-tab-pane>
          <a-tab-pane v-if="can('purchase.view')" key="purchases" title="采购单">
            <a-table :data="relatedPurchases" row-key="id" :pagination="{pageSize:8}" :columns="[{title:'采购单号',slotName:'id'},{title:'采购日期',dataIndex:'date'},{title:'物料项数',slotName:'count'},{title:'整单金额',slotName:'amount'},{title:'状态',dataIndex:'status'}]">
              <template #id="{record}"><a-button type="text" @click="relatedPurchase=record">{{record.id}}</a-button></template>
              <template #count="{record}">{{record.lines.length}}</template>
              <template #amount="{record}">{{!can('purchase.money') || record.totalAmount == null ? '—' : '¥'+money(record.totalAmount)}}</template>
            </a-table>
          </a-tab-pane>
        </template>
      </a-tabs>
    </template>
  </a-modal>
  <PurchaseOrdersModule v-if="relatedPurchase" :state="state" :entry-order="relatedPurchase" @closed="relatedPurchase=null" @create-material="quickAddArchiveMaterial"/>
  <a-modal v-model:visible="showDialog" :modal-class="['workbench-modal', { 'quote-material-create-modal': !!dialogForm.sourceLineId }]" :title="dialogTitle" @ok="dialogType==='asset'?saveAsset():dialogType==='role'?saveRole():dialogType==='employee'?saveEmployee():showDialog=false"><a-form :model="dialogForm" layout="vertical"><template v-if="dialogType==='asset'"><a-form-item label="名称"><a-input v-model="dialogForm.name"/></a-form-item><template v-if="['面料','辅料'].includes(dialogForm.category)"><a-form-item label="规格"><a-input v-model="dialogForm.spec"/></a-form-item><a-form-item label="颜色"><a-input v-model="dialogForm.color"/></a-form-item><a-form-item label="单位"><a-select v-model="dialogForm.unit"><a-option v-for="unit in ['米','码','kg','个','条','件']" :key="unit">{{unit}}</a-option></a-select></a-form-item><a-form-item label="默认供应商"><a-select v-model="dialogForm.supplier" allow-create><a-option v-for="supplier in suppliers.filter(item=>item.active!==false&&(item.supplierType||[]).includes(dialogForm.category))" :key="supplier.id">{{supplier.name}}</a-option></a-select></a-form-item></template><template v-if="dialogForm.category==='供应商'"><a-form-item label="供应类型"><a-checkbox-group v-model="dialogForm.supplierType"><a-checkbox value="面料">面料</a-checkbox><a-checkbox value="辅料">辅料</a-checkbox></a-checkbox-group></a-form-item></template><template v-if="['客户','供应商'].includes(dialogForm.category)"><a-form-item label="联系人"><a-input v-model="dialogForm.contact"/></a-form-item><a-form-item label="联系方式"><a-input v-model="dialogForm.contactPhone"/></a-form-item></template><a-form-item label="备注"><a-textarea v-model="dialogForm.note"/></a-form-item></template><template v-else-if="dialogType==='role'"><a-form-item label="角色名称"><a-input v-model="dialogForm.name" :disabled="['老板','老板娘'].includes(dialogForm.originalName)"/></a-form-item><a-form-item label="分组"><a-input v-model="dialogForm.group"/></a-form-item><a-form-item label="操作权限"><a-checkbox-group v-model="dialogForm.grants" :disabled="['老板','老板娘'].includes(dialogForm.originalName)" class="demo-permission-grid"><fieldset v-for="(permissions, group) in permissionGroups" :key="group"><legend>{{group}}</legend><a-checkbox v-for="(label, key) in permissions" :key="key" :value="key">{{label}}</a-checkbox></fieldset></a-checkbox-group></a-form-item></template><template v-else-if="dialogType==='employee'"><a-form-item label="员工姓名"><a-input v-model="dialogForm.name"/></a-form-item><a-form-item label="角色"><a-select v-model="dialogForm.roles" multiple><a-option v-for="role in state.roles" :key="role.name">{{role.name}}</a-option></a-select></a-form-item><a-form-item label="有效权限"><div>{{employeeGrants(state, dialogForm.roles).map(key => permissionLabels[key]).join('、') || '—'}}</div></a-form-item></template><template v-else><a-form-item label="当前密码"><a-input-password autocomplete="current-password"/></a-form-item><a-form-item label="新密码"><a-input-password autocomplete="new-password"/></a-form-item><a-form-item label="确认新密码"><a-input-password autocomplete="new-password"/></a-form-item></template></a-form></a-modal>
  <a-modal v-model:visible="materialSearchOpen" modal-class="workbench-modal quote-material-modal" :title="materialSearchCategory + '资料检索'" :footer="false" width="720px"><a-input v-model="materialSearchQuery" allow-clear placeholder="搜索名称、规格、颜色或供应商"/><a-table class="quote-material-results" :data="materialMatches" :pagination="{ pageSize: 6 }" :columns="[{title:'名称',dataIndex:'name'},{title:'规格',dataIndex:'spec'},{title:'颜色',dataIndex:'color'},{title:'供应商',dataIndex:'supplier'},{title:'操作',slotName:'actions'}]"><template #actions="{record}"><a-button type="text" @click="chooseMaterial(materialSearchLine, record)">选用</a-button></template></a-table><div class="quote-material-modal-footer"><a-button type="text" @click="materialSearchOpen=false">取消</a-button><a-button type="primary" @click="quickAddMaterial(materialSearchLine)">快速新增{{ materialSearchCategory }}</a-button></div></a-modal>
  <a-modal v-model:visible="detailVisible" modal-class="workbench-modal quote-detail-modal" :title="'报价预览 · ' + (detailQuote?.quoteNumber || '')" :footer="false" width="980px"><template #title><div class="quote-detail-heading"><span>报价预览<span v-if="detailQuote?.quoteNumber"> · {{ detailQuote.quoteNumber }}</span></span><div v-if="detailQuote && can('quote.output')" class="quote-detail-actions"><a-dropdown trigger="click"><a-button type="primary">打印 / 下载 <icon-down/></a-button><template #content><a-doption @click="openQuoteOutput('print')">打印</a-doption><a-doption @click="openQuoteOutput('download')">下载图片</a-doption></template></a-dropdown></div></div></template><template v-if="detailQuote"><div class="quote-detail-summary"><a-descriptions :column="3" bordered><a-descriptions-item label="客户">{{detailQuote.customer}}</a-descriptions-item><a-descriptions-item label="联系人">{{detailQuote.contact || '—'}}</a-descriptions-item><a-descriptions-item label="报价状态">{{({ quoting: '报价中', confirmed: '已确认', void: '已作废' }[detailQuote.status] || detailQuote.status || '报价中')}}</a-descriptions-item><a-descriptions-item label="款式数量">{{quoteStyleList(detailQuote).length}} 款</a-descriptions-item><a-descriptions-item label="总件数">{{money(detailQuote.quantity || quoteStyleList(detailQuote).reduce((sum,style)=>sum+quotationTotals(style,detailQuote.marginFactor).quantity,0))}} 件</a-descriptions-item><a-descriptions-item label="整单金额">¥{{money(detailQuote.grandTotal)}}</a-descriptions-item></a-descriptions></div><div class="quote-detail-previews"><div class="quote-summary-fit" v-fit-preview><article class="quote-summary-sheet"><header><span>奥拼服饰 × {{detailQuote.customer}}</span><div><h3>汇总报价单</h3><small>{{detailQuote.quoteNumber}}</small></div></header><table><thead><tr><th>款式</th><th>件数</th><th>单价</th><th>金额</th></tr></thead><tbody><tr v-for="(style,index) in quoteStyleList(detailQuote)" :key="style.id"><th><span class="quote-detail-style-name"><img v-if="style.photo" :src="style.photo" :alt="style.style || '款式图片'"/><span v-else class="quote-detail-no-photo"><icon-skin/></span>{{style.style || ('款式 ' + (index+1))}}</span><small>{{style.styleNumber || ''}}</small></th><td>{{quotationTotals(style,detailQuote.marginFactor).quantity}}</td><td>¥{{money(quotationTotals(style,detailQuote.marginFactor).unitPrice)}}</td><td>¥{{money(quotationTotals(style,detailQuote.marginFactor).grandTotal)}}</td></tr></tbody><tfoot><tr><th>合计</th><td>{{money(detailQuote.quantity || quoteStyleList(detailQuote).reduce((sum,style)=>sum+quotationTotals(style,detailQuote.marginFactor).quantity,0))}}</td><td></td><td>¥{{money(detailQuote.grandTotal)}}</td></tr></tfoot></table></article></div><template v-for="(preview,index) in detailPreviewUrls" :key="quoteStyleList(detailQuote)[index]?.id || index"><img v-if="preview" class="quote-detail-style-preview" :src="preview" :alt="(quoteStyleList(detailQuote)[index]?.style || '款式') + '报价明细预览'"/><a-empty v-else description="该款预览生成失败"/></template><a-empty v-if="!detailPreviewUrls.length" description="正在生成款式报价预览"/></div></template></a-modal>
  <a-modal v-model:visible="quoteOutputOpen" modal-class="workbench-modal quote-output-modal" :title="quoteOutputMode==='print'?'打印报价':'下载报价 PNG'" :footer="false" width="560px"><template v-if="detailQuote"><p class="quote-output-prompt">选择需要{{quoteOutputMode==='print'?'打印':'下载'}}的款式</p><a-checkbox-group v-model="quoteOutputStyleIds"><a-space direction="vertical"><a-checkbox v-for="style in quoteStyleList(detailQuote)" :key="style.id" :value="style.id">{{style.style || '未命名款式'}}</a-checkbox></a-space></a-checkbox-group><div class="quote-output-actions"><a-button @click="quoteOutputOpen=false">取消</a-button><a-button type="primary" :disabled="!quoteOutputStyleIds.length" @click="confirmQuoteOutput">{{quoteOutputMode==='print'?'打印所选款式':'下载所选款式 PNG'}}</a-button></div></template></a-modal>
  </main></div>`
};

window.addEventListener('aopin-save-error', () => Message.error('本地保存失败，请保留当前页面并检查浏览器存储空间。'));
async function startWorkbench() {
try {
  await initializeStorage();
  createApp(App).use(ArcoVue).mount('#app');
} catch (error) {
  document.querySelector('#app').textContent = '本地数据读取失败，请检查浏览器存储权限后刷新。原有数据未被清除。';
  console.error(error);
}

}
startWorkbench();
