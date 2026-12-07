import { can as hasGrant } from './demoPermissions.js';
import { can as canAccess } from './demoPermissions.js';
import { assetId } from './assetRelations.js';
import MaterialNameInput from './MaterialNameInput.js';
import { computed, ref, watch } from 'vue';
import { Message } from '@arco-design/web-vue';
import { IconPlus } from '@arco-design/web-vue/es/icon';
import { logAction, newId, saveState } from './quotationStore.js';
import { createSampleProject, createSampleRound, markPreproductionSample, normalizeSampleProject, projectProgress, roundProgress, SAMPLE_WORKS } from './sampleProjectModel.js';

import { readStylePhoto, reserveStyleNumber } from './styleFields.js';

const numericUsage = value => value == null || String(value).trim() === '' || !Number.isFinite(Number(value)) ? undefined : Number(value);
const clone = value => JSON.parse(JSON.stringify(value));
const quoteStyles = quote => Array.isArray(quote?.styles) && quote.styles.length
  ? quote.styles
  : quote?.style ? [{ ...quote, id: quote.activeStyleId || quote.id }] : [];

export default {
  components: { IconPlus, MaterialNameInput },
  emits: ['create-material'],
  props: { state: { type: Object, required: true }, projectId: { type: String, default: '' } },
  setup(props, { emit }) {
    const state = props.state;
    const can = permission => hasGrant(state, 'sample.' + permission);
    const canWork = () => can('view') && can(selectedWorkKey.value);
    const normalizedProjects = (state.sampleProjects || []).map(project => normalizeSampleProject(project, newId));
    if (JSON.stringify(normalizedProjects) !== JSON.stringify(state.sampleProjects || [])) {
      state.sampleProjects = normalizedProjects;
      saveState(state);
    }

    const searchDraft = ref('');
    const appliedSearch = ref('');
    const statusDraft = ref('全部项目状态');
    const originDraft = ref('全部来源');
    const progressDraft = ref('全部轮次进度');
    const createdAfterDraft = ref('');
    const createdBeforeDraft = ref('');
    const filters = ref({ status: '全部项目状态', origin: '全部来源', progress: '全部轮次进度', createdAfter: '', createdBefore: '' });
    const createOpen = ref(false);
    const createMode = ref('quotation');
    const createDraft = ref({ customer: '', styles: [] });
    const quoteInput = ref('');
    const quoteId = ref('');
    const quoteQuery = ref('');
    const styleIds = ref([]);
    const importing = ref(false);
    const detailOpen = ref(false);
    const detailDraft = ref(null);
    const projectBulkOrders = computed(() => {
      const project = detailDraft.value;
      if (!project?.preproductionRoundId) return [];
      const sampleId = `${project.id}:${project.preproductionRoundId}`;
      return (state.productionOrders || []).filter(order => (order.lines || []).some(line => line.sampleId === sampleId)
        || (order.sampleId || (order.sourceType === 'sample' ? order.sourceId : '')) === sampleId);
    });
    const openRelatedTab = path => window.open(`${location.origin}${location.pathname}${path}`, '_blank', 'noopener,noreferrer');
    const photoPreviewOpen = ref(false);
    const displayCreatedAt = value => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString('zh-CN', { timeZone: 'Asia/Shanghai', hour12: false }) : '—';
    const selectedRoundId = ref('');
    const selectedWorkKey = ref('craft');

    const quotations = computed(() => state.assets.filter(asset => asset.category === '客户')
      .flatMap(customer => (customer.quotationHistory || []).filter(quote => quote.status === 'confirmed')
        .map(quote => ({ customer, quote, label: `${customer.name} · ${quote.quoteNumber || quote.id} · ${quoteStyles(quote).length} 款` })))
      .sort((a, b) => String(b.quote.updatedAt || b.quote.savedAt || '').localeCompare(String(a.quote.updatedAt || a.quote.savedAt || ''))));
    const selectedQuote = computed(() => quotations.value.find(({ quote }) => quote.id === quoteId.value));
    const styleMatches = (style, term) => `${style.style || ''} ${style.styleNumber || ''}`.toLowerCase().includes(term);
    const quoteOptions = computed(() => {
      const term = quoteInput.value.trim().toLowerCase();
      if (!term || selectedQuote.value) return [];
      return quotations.value.filter(({ label, quote }) => label.toLowerCase().includes(term) || quoteStyles(quote).some(style => styleMatches(style, term)))
        .map(({ label, quote }) => ({ label, value: quote.id }));
    });
    const selectedQuoteStyles = computed(() => [...quoteStyles(selectedQuote.value?.quote)]
      .sort((a, b) => Number(styleMatches(b, quoteQuery.value)) - Number(styleMatches(a, quoteQuery.value))));
    const hasProject = style => state.sampleProjects.some(project => project.quoteId === quoteId.value && project.styleId === style.id);
    const selectQuote = id => {
      const option = quotations.value.find(({ quote }) => quote.id === id);
      if (!option) return;
      quoteId.value = id;
      quoteInput.value = option.label;
      styleIds.value = [];
    };
    const changeQuoteInput = value => {
      if (selectedQuote.value && value === quoteId.value) return;
      quoteInput.value = value;
      if (value === selectedQuote.value?.label) return;
      quoteQuery.value = value.trim().toLowerCase();
      quoteId.value = '';
      styleIds.value = [];
    };

    const filteredProjects = computed(() => {
      const term = appliedSearch.value.trim().toLocaleLowerCase();
      const after = filters.value.createdAfter ? new Date(`${filters.value.createdAfter}T00:00:00`) : null;
      const before = filters.value.createdBefore ? new Date(`${filters.value.createdBefore}T23:59:59`) : null;
      return state.sampleProjects.filter(project => {
        const matchesSearch = !term || `${project.id} ${project.name} ${project.customer} ${project.quoteNumber || ''} ${project.styleNumber || ''}`.toLocaleLowerCase().includes(term);
        const progress = projectProgress(project);
        const progressStatus = project.status === '已归档' ? '已归档' : progress.completed === 0 ? '未开始' : progress.readyRounds ? '可标记产前样' : '进行中';
        const createdAt = project.createdAt ? new Date(project.createdAt) : null;
        return matchesSearch
          && (filters.value.status === '全部项目状态' || project.status === filters.value.status)
          && (filters.value.origin === '全部来源' || (project.createdFrom === 'quotation' ? '从报价创建' : '纯新建') === filters.value.origin)
          && (filters.value.progress === '全部轮次进度' || progressStatus === filters.value.progress)
          && (!after || (createdAt && createdAt >= after))
          && (!before || (createdAt && createdAt <= before));
      });
    });

    const applyFilters = () => {
      appliedSearch.value = searchDraft.value;
      filters.value = { status: statusDraft.value, origin: originDraft.value, progress: progressDraft.value, createdAfter: createdAfterDraft.value, createdBefore: createdBeforeDraft.value };
    };
    const clearFilters = () => {
      searchDraft.value = '';
      appliedSearch.value = '';
      statusDraft.value = '全部项目状态';
      originDraft.value = '全部来源';
      progressDraft.value = '全部轮次进度';
      createdAfterDraft.value = '';
      createdBeforeDraft.value = '';
      filters.value = { status: '全部项目状态', origin: '全部来源', progress: '全部轮次进度', createdAfter: '', createdBefore: '' };
    };
    const removeFilter = key => {
      if (key === 'search') searchDraft.value = appliedSearch.value = '';
      if (key === 'status') statusDraft.value = filters.value.status = '全部项目状态';
      if (key === 'origin') originDraft.value = filters.value.origin = '全部来源';
      if (key === 'progress') progressDraft.value = filters.value.progress = '全部轮次进度';
      if (key === 'dates') { createdAfterDraft.value = filters.value.createdAfter = ''; createdBeforeDraft.value = filters.value.createdBefore = ''; }
    };
    const activeFilters = computed(() => [
      ...(appliedSearch.value ? [{ key: 'search', label: `搜索：${appliedSearch.value}` }] : []),
      ...(filters.value.status !== '全部项目状态' ? [{ key: 'status', label: filters.value.status }] : []),
      ...(filters.value.origin !== '全部来源' ? [{ key: 'origin', label: filters.value.origin }] : []),
      ...(filters.value.progress !== '全部轮次进度' ? [{ key: 'progress', label: filters.value.progress }] : []),
      ...(filters.value.createdAfter || filters.value.createdBefore ? [{ key: 'dates', label: `${filters.value.createdAfter || '不限'} 至 ${filters.value.createdBefore || '不限'}` }] : [])
    ]);

    const openCreate = () => { if (!can('create')) return;
      addCustomer.value = false;
      createDraft.value = { customer: '', styles: [] };
      changeQuoteInput('');
      createMode.value = 'quotation';
      createOpen.value = true;
    };
    const importStyles = async (event, target) => {
      const input = event.target;
      const draft = createDraft.value;
      const files = Array.from(input.files || []);
      importing.value = true;
      try {
        const photos = await Promise.all(files.map(readStylePhoto));
        if (!createOpen.value || createDraft.value !== draft) return;
        if (target && photos.length) target.photo = photos[0];
        else draft.styles.push(...photos.map(photo => ({ id: newId('STYLE'), style: '', photo })));
      } catch (error) {
        Message.error(error.message || '款式图导入失败。');
      } finally {
        importing.value = false;
        input.value = '';
      }
    };
    const numberStyles = () => {
      for (const style of createDraft.value.styles) reserveStyleNumber(style, createDraft.value.customer);
    };
    const saving = ref(false);
    const addCustomer = ref(false);
    const saveNewProject = async () => { if (!can('create') || saving.value) return;
      if (importing.value) return;
      const linked = createMode.value === 'quotation';
      const quote = linked ? selectedQuote.value?.quote : null;
      const customer = linked ? selectedQuote.value?.customer.name : createDraft.value.customer.trim();
      const styles = linked ? selectedQuoteStyles.value.filter(style => styleIds.value.includes(style.id)) : createDraft.value.styles;
      if (!customer || !styles.length || styles.some(style => !style.style?.trim())) {
        Message.error(linked ? '请选择报价单及至少一个有名称的款式。' : '请选择客户，上传款式图并填写每个款式的名称。');
        return;
      }
      let customerId = linked ? selectedQuote.value.customer.id : assetId(state, '客户', customer);
      const existing = state.assets.find(asset => asset.category === '客户' && asset.name === customer);
      if (!linked && (existing?.active === false || (!customerId && (existing || !addCustomer.value || !canAccess(state, 'asset.edit'))))) {
        return Message.warning('请选择已启用的客户，或先新增客户资料。');
      }
      const newCustomer = customerId ? null : { id: newId('CUS'), category: '客户', name: customer, active: true, quotationHistory: [] };
      customerId ||= newCustomer?.id;
      if (!linked) numberStyles();
      const projects = styles.map(style => {
        const project = createSampleProject({
          id: newId('SAMPLE').toUpperCase(), name: style.style, customer,
          createdFrom: createMode.value, quoteId: quote?.id || '', quoteNumber: quote?.quoteNumber || '',
          styleId: style.id, styleNumber: style.styleNumber || '', photo: style.photo || '', idFactory: newId
        });
        project.customerId = customerId;
        if (quote) {
          const materials = project.rounds[0].works.materials;
          materials.bomItems = (style.lines || [])
            .filter(line => ['面料', '辅料'].includes(line.category) && line.name?.trim())
            .map(line => {
              const archive = state.assets.find(asset => asset.id === line.materialId && asset.category === line.category);
              return {
                id: newId('BOM'), category: line.category, name: line.name,
                code: line.code || line.materialSnapshot?.code || archive?.code || '',
                spec: line.materialSnapshot?.spec || line.spec || archive?.spec || '',
                supplier: line.materialSnapshot?.supplier || line.supplier || archive?.supplier || '',
                amount: numericUsage(line.usage) ?? numericUsage(archive?.usage ?? archive?.amount),
                unit: line.materialSnapshot?.unit || line.unit || archive?.unit || ''
              };
            });
          materials.importedCount = materials.bomItems.length;
        }
        return project;
      });
      const next = { ...state, assets: newCustomer ? [newCustomer, ...state.assets] : state.assets,
        sampleProjects: [...projects, ...state.sampleProjects], logs: [...state.logs] };
      for (const project of projects) logAction(next, '新建打样项目', `${project.id} · ${project.name}`);
      if (!await persistProjectChange(next)) return;
      createOpen.value = false;
      if (projects.length === 1) openDetail(projects[0]);
      else {
        clearFilters();
        Message.success(`已创建 ${projects.length} 个打样项目。`);
      }
    };

    const openDetail = project => {
      detailDraft.value = clone(project);
      selectedRoundId.value = project.rounds?.at(-1)?.id || '';
      selectedWorkKey.value = 'craft';
      location.hash = `#sample-project/${encodeURIComponent(project.id)}`;
    };
    const closeDetail = () => { location.hash = '#samples'; };
    watch(() => props.projectId, projectId => {
      if (!projectId) { detailOpen.value = false; detailDraft.value = null; return; }
      const project = state.sampleProjects.find(item => item.id === decodeURIComponent(projectId));
      if (!project) { location.hash = '#samples'; return; }
      detailDraft.value = clone(project);
      selectedRoundId.value = project.rounds?.at(-1)?.id || '';
      selectedWorkKey.value = 'craft';
      detailOpen.value = false;
    }, { immediate: true });
    const selectedProject = computed(() => detailDraft.value);
    const selectedRound = computed(() => detailDraft.value?.rounds?.find(round => round.id === selectedRoundId.value) || detailDraft.value?.rounds?.[0] || null);
    const selectedRoundProgress = computed(() => selectedRound.value ? roundProgress(selectedRound.value) : { completed: 0, total: SAMPLE_WORKS.length, ready: false });
    const sampleUnlocked = computed(() => ['craft', 'pattern', 'materials'].every(key => selectedRound.value?.works[key].status === '已完成'));
    const saveWork = async () => { if (!canWork() || saving.value) return;
      const round = selectedRound.value;
      if (!round || detailDraft.value.status === '已归档') return;
      const key = selectedWorkKey.value;
      const work = round.works[key];
      if (key === 'sample') {
        if (!sampleUnlocked.value) return;
        if (!work.attachments.some(file => file.type?.startsWith('image/') && file.data)) {
          Message.warning('请先上传本轮样衣照片。');
          return;
        }

      }
      if (key === 'materials' && work.bomItems.some(item => !item.name?.trim())) {
        Message.warning('请填写物料名称，或移除空白物料行。');
        return;
      }
      const project = latestProject();
      if (!project || project.status === '已归档') return;
      let target = project.rounds.find(item => item.id === round.id);
      if (!target) {
        if (!can('create')) return;
        target = createSampleRound(project.rounds.length + 1, null, () => round.id);
        project.rounds.push(target);
      }
      if (key === 'sample' && !['craft', 'pattern', 'materials'].every(item => target.works[item].status === '已完成')) return;
      target.works[key] = { ...clone(work), status: '已完成', updatedAt: new Date().toISOString() };
      if (key === 'sample') {
        target.status = '已完成';
        target.tracking ||= { status: '待寄样', location: '', feedback: '', note: '' };
      }
      if (!await saveDetail(project, '更新打样项目轮次资料')) return;
      round.works[key].status = target.works[key].status;
      round.works[key].updatedAt = target.works[key].updatedAt;
      round.status = target.status;
      round.tracking = target.tracking;
      Message.success(key === 'sample' ? '本轮已完成，样衣已进入样衣管理。' : '已保存本区资料。');
    };
    const resolvedRole = work => {
      const declared = SAMPLE_WORKS.find(item => item.key === work)?.role || '负责人';
      const fallback = SAMPLE_WORKS.find(item => item.key === work)?.fallbackRole;
      return state.roles.some(role => role.name === declared) ? declared : fallback || declared;
    };
    const latestProject = () => {
      const project = state.sampleProjects.find(item => item.id === detailDraft.value?.id);
      return project ? clone(project) : null;
    };
    const persistProjectChange = async next => {
      saving.value = true;
      try {
        if (!await saveState(next)) return false;
        Object.assign(state, { assets: next.assets, sampleProjects: next.sampleProjects, logs: next.logs });
        return true;
      } finally { saving.value = false; }
    };
    const saveDetail = async (project, action) => {
      project.updatedAt = new Date().toISOString();
      const next = { ...state, logs: [...state.logs],
        sampleProjects: state.sampleProjects.map(item => item.id === project.id ? project : item) };
      logAction(next, action, `${project.id} · ${selectedRound.value?.name || ''}`);
      return persistProjectChange(next);
    };
    const addBlankRound = () => { if (!can('create')) return;
      const project = detailDraft.value;
      if (!project || project.status === '已归档') return;
      if (!roundProgress(project.rounds.at(-1)).ready) {
        Message.warning('请先完成当前轮次的样衣制作。');
        return;
      }
      const round = createSampleRound(project.rounds.length + 1, null, newId);
      project.rounds.push(round);
      selectedRoundId.value = round.id;
    };
    const copyPreviousWork = () => { if (!canWork()) return;
      const rounds = detailDraft.value?.rounds || [];
      const currentIndex = rounds.findIndex(round => round.id === selectedRoundId.value);
      const previous = rounds[currentIndex - 1];
      const current = rounds[currentIndex];
      if (!previous || !current || detailDraft.value.status === '已归档') return;
      const key = selectedWorkKey.value;
      if (key === 'sample') return;
      const source = previous.works[key];
      const target = current.works[key];
      target.content = source.content;
      target.attachments = clone(source.attachments || []);
      if (key === 'materials') target.bomItems = clone(source.bomItems || []);
      target.updatedAt = new Date().toISOString();
      Message.success(`已复制上一轮${workList.find(work => work.key === key)?.label}，保存后生效。`);
    };
    const addWorkAttachments = async (work, event) => { if (!canWork()) return;
      const record = selectedRound.value?.works?.[work];
      if (!record || (work === 'sample' && !sampleUnlocked.value)) return;
      for (const file of [...(event.target.files || [])]) {
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error(`无法读取文件：${file.name}`));
          reader.readAsDataURL(file);
        });
        record.attachments.push({ id: newId('FILE'), name: file.name, type: file.type, data });
      }
      event.target.value = '';
    };
    const removeWorkAttachment = (work, fileId) => { if (!canWork()) return;
      const record = selectedRound.value?.works?.[work];
      if (record) record.attachments = record.attachments.filter(file => file.id !== fileId);
    };
    const selectMaterial = (item, asset) => {
      if (detailDraft.value?.status === '已归档') return;
      Object.assign(item, {
        name: asset.name, code: asset.code || '', spec: asset.spec || '',
        supplier: asset.supplier || '', unit: asset.unit || '',
        amount: numericUsage(asset.usage ?? asset.amount)
      });
    };
    const createMaterial = item => emit('create-material', item, asset => selectMaterial(item, asset));
    const bomGroups = computed(() => [...new Set(['面料', '辅料', ...(selectedRound.value?.works.materials.bomItems || []).map(item => item.category)])].map(category => ({
      category, rows: (selectedRound.value?.works.materials.bomItems || []).filter(item => item.category === category)
    })));
    const addBomItem = category => {
      if (!canWork() || detailDraft.value.status === '已归档') return;
      selectedRound.value.works.materials.bomItems.push({ id: newId('BOM'), category, name: '', code: '', spec: '', supplier: '', amount: undefined, unit: '' });
    };
    const removeBomItem = id => {
      const items = selectedRound.value?.works.materials.bomItems;
      if (items) selectedRound.value.works.materials.bomItems = items.filter(item => item.id !== id);
    };
    const finishProject = async () => {
      if (!can('archive') || saving.value) return;
      const project = latestProject();
      if (!project) return;
      const result = markPreproductionSample(project, selectedRoundId.value);
      if (!result.ok) { Message.warning(result.reason); return; }
      if (await saveDetail(project, '标记产前样并结束打样项目')) detailDraft.value = clone(project);
    };
    const progressLabel = project => {
      const progress = projectProgress(project);
      if (project.status === '已归档') return '已归档';
      if (!progress.completed) return '未开始';
      if (progress.readyRounds) return '可标记产前样';
      return '进行中';
    };
    const workList = SAMPLE_WORKS;
    return { state, saving, addCustomer, canAccess, can, canWork, projectBulkOrders, openRelatedTab, photoPreviewOpen, displayCreatedAt, selectMaterial, createMaterial, searchDraft, appliedSearch, statusDraft, originDraft, progressDraft, createdAfterDraft, createdBeforeDraft, filters, createOpen, createMode, createDraft, detailOpen, detailDraft, selectedRoundId, selectedWorkKey, quoteInput, quoteOptions, changeQuoteInput, selectQuote, selectedQuote, selectedQuoteStyles, styleIds, hasProject, importStyles, importing, numberStyles, filteredProjects, activeFilters, applyFilters, clearFilters, removeFilter, openCreate, saveNewProject, openDetail, closeDetail, selectedProject, selectedRound, selectedRoundProgress, resolvedRole, saveWork, sampleUnlocked, addBlankRound, copyPreviousWork, addWorkAttachments, removeWorkAttachment, bomGroups, addBomItem, removeBomItem, finishProject, projectProgress, roundProgress, progressLabel, workList };
  },
  template: `
  <section v-if="!projectId" class="vue-module-page list-module-page sample-projects-page">
    <div class="vue-page-toolbar sample-project-toolbar">
      <div class="sample-project-filter-actions">
        <a-input class="sample-project-search" v-model="searchDraft" allow-clear placeholder="搜索项目、款式、客户、报价单号或款式编号" @press-enter="applyFilters"/>
        <a-select v-model="statusDraft" aria-label="项目状态筛选"><a-option>全部项目状态</a-option><a-option>进行中</a-option><a-option>已归档</a-option></a-select>
        <a-button type="outline" @click="applyFilters">查询</a-button>
        <a-button type="text" @click="clearFilters">清空</a-button>
      </div>
      <div class="sample-project-toolbar-actions"><a-button type="primary" v-if="can('create')" @click="openCreate">新建打样项目</a-button></div>
    </div>
    <div v-if="filteredProjects.length" class="business-card-grid">
      <a v-for="project in filteredProjects" :key="project.id" class="business-image-card sample-project-card" :href="'#sample-project/'+encodeURIComponent(project.id)" :aria-label="'打开打样项目：'+project.name+'，'+project.customer+'，'+project.id" @click.prevent="openDetail(project)">
        <div class="business-card-image"><img v-if="project.photo" :src="project.photo" :alt="project.name"/><span v-else class="sample-project-empty-icon">样衣</span><span class="business-stage-tag">{{project.status}}</span><span v-if="project.preproductionRoundId" class="sample-preproduction-tag">产前样 · {{project.rounds.find(round=>round.id===project.preproductionRoundId)?.name}}</span></div>
        <div class="business-card-body sample-project-card-footer"><strong class="business-card-title">{{project.name}}</strong><span class="business-card-customer">{{project.customer}}</span><div class="business-card-summary"><span>{{project.rounds.length}} 轮</span><span>{{project.quoteNumber || (project.createdFrom==='quotation'?'报价已关联':'报价待关联')}}</span></div></div>
      </a>
    </div>
    <a-empty v-else description="暂无符合条件的打样项目"><a-button type="primary" v-if="can('create')" @click="openCreate">新建打样项目</a-button></a-empty>
  </section>

    <a-modal v-if="!projectId" v-model:visible="createOpen" modal-class="workbench-modal sample-project-create-modal" title="新建打样项目" :footer="false">
      <a-form :model="createDraft" layout="vertical">
        <a-tabs v-model:active-key="createMode">
          <a-tab-pane key="quotation" title="从报价单创建">
            <a-form-item label="报价单" required>
              <a-auto-complete :model-value="quoteInput" :data="quoteOptions" :filter-option="false"
                placeholder="输入客户、报价单号、款式名或款式编号" allow-clear
                @update:model-value="changeQuoteInput" @select="selectQuote"/>
            </a-form-item>
            <template v-if="selectedQuote">
              <div class="sample-create-list-heading"><strong>选择打样款式</strong><span>已选 {{ styleIds.length }} 款</span></div>
              <a-checkbox-group v-model="styleIds" class="sample-create-style-list">
                <a-checkbox v-for="style in selectedQuoteStyles" :key="style.id" :value="style.id" class="sample-create-style-row">
                  <img v-if="style.photo" :src="style.photo" alt=""/><span v-else class="sample-create-placeholder">无图</span>
                  <span><strong>{{ style.style || '未命名款式' }}</strong><small>{{ style.styleNumber || '—' }}</small></span>
                  <a-tag v-if="hasProject(style)" color="orange">已有打样项目</a-tag>
                </a-checkbox>
              </a-checkbox-group>
            </template>
            <p v-else-if="quoteInput.trim() && !quoteOptions.length" class="sample-create-hint">暂无匹配的已确认报价。</p>
          </a-tab-pane>
          <a-tab-pane key="manual" title="直接新建">
            <a-form-item label="客户" required><a-auto-complete v-model="createDraft.customer"
              :data="state.assets.filter(item => item.category === '客户' && item.active !== false).map(item => item.name)"
              placeholder="输入或选择客户" @blur="numberStyles" @select="value => { createDraft.customer = value; numberStyles(); }"/></a-form-item>
            <a-checkbox v-if="canAccess(state, 'asset.edit') && createDraft.customer.trim() && !state.assets.some(asset => asset.category === '客户' && asset.name === createDraft.customer.trim())" v-model="addCustomer">同时新增该客户资料</a-checkbox>
            <div class="sample-create-list-heading"><strong>款式</strong><label class="sample-attachment-upload">
              {{ importing ? '正在读取图片' : '批量上传款式图' }}
              <input type="file" accept="image/*" multiple :disabled="importing" @change="importStyles($event)"/>
            </label></div>
            <div class="sample-create-style-list">
              <div v-for="style in createDraft.styles" :key="style.id" class="sample-create-manual-row">
                <img :src="style.photo" alt="款式图"/>
                <div><a-input v-model="style.style" placeholder="输入款式名称" aria-label="款式名称" @blur="numberStyles"/>
                  <small>{{ style.styleNumberCustomer === createDraft.customer.trim().toLowerCase() && style.styleNumber ? style.styleNumber : '款式编号自动生成' }}</small></div>
                <label class="sample-attachment-upload">换图<input type="file" accept="image/*" :disabled="importing" @change="importStyles($event, style)"/></label>
                <a-button type="text" status="danger" @click="createDraft.styles = createDraft.styles.filter(item => item.id !== style.id)">移除</a-button>
              </div>
              <p v-if="!createDraft.styles.length" class="sample-create-hint">上传款式图后，为每个款式填写名称。</p>
            </div>
          </a-tab-pane>
        </a-tabs>
      </a-form>
      <div class="sample-modal-actions"><a-button @click="createOpen=false">取消</a-button>
        <a-button type="primary" :loading="saving" :disabled="importing || (createMode === 'quotation' ? !selectedQuote || !styleIds.length : !createDraft.customer.trim() || !createDraft.styles.length || createDraft.styles.some(style => !style.style.trim()))" @click="saveNewProject">
          {{ (createMode === 'quotation' ? styleIds.length : createDraft.styles.length) > 1 ? '创建 ' + (createMode === 'quotation' ? styleIds.length : createDraft.styles.length) + ' 个项目' : '创建项目' }}
        </a-button></div>
    </a-modal>

    <section v-if="projectId && detailDraft" class="vue-module-page list-module-page sample-project-detail-page">
        <div class="vue-page-toolbar sample-project-detail-toolbar"><a-button type="text" @click="closeDetail">返回打样项目</a-button></div>
        <header class="sample-project-overview">
          <button v-if="detailDraft.photo" type="button" class="sample-project-thumbnail" aria-label="查看款式大图" @click="photoPreviewOpen=true"><img :src="detailDraft.photo" :alt="detailDraft.name+'款式图'"/></button>
          <span v-else class="sample-project-thumbnail sample-foundation-placeholder">暂无款式图</span>
          <div class="sample-project-overview-info">
            <div class="sample-project-overview-title"><h1>{{detailDraft.name}}</h1><span class="sample-project-state" :class="{'is-ended':detailDraft.status==='已归档'}">{{detailDraft.status}}</span></div>
            <dl>
              <div><dt>客户</dt><dd>{{detailDraft.customer}}</dd></div>
              <div><dt>款式编号</dt><dd>{{detailDraft.styleNumber || '—'}}</dd></div>
              <div><dt>报价来源</dt><dd><button v-if="detailDraft.quoteId && can('view')" type="button" class="sample-related-link" @click="openRelatedTab('#quotation-preview/'+encodeURIComponent(detailDraft.quoteId))">{{detailDraft.quoteNumber || '查看报价'}} ↗</button><span v-else>{{detailDraft.createdFrom === 'quotation' ? (detailDraft.quoteNumber || '报价已关联') : '直接新建'}}</span></dd></div>
              <div><dt>创建时间</dt><dd>{{displayCreatedAt(detailDraft.createdAt)}}</dd></div>
            </dl>
            <div class="sample-project-reference-row"><small class="sample-project-reference">项目编号 {{detailDraft.id}}</small><button v-if="detailDraft.preproductionRoundId" type="button" class="sample-related-link" @click="openRelatedTab('#sample-orders/'+encodeURIComponent(detailDraft.id))">查看大货订单<span v-if="projectBulkOrders.length"> · {{projectBulkOrders.length}}</span></button></div>
          </div>
        </header>
        <a-modal v-if="detailDraft.photo" v-model:visible="photoPreviewOpen" :title="detailDraft.name" :footer="false" modal-class="workbench-modal sample-project-photo-modal">
          <img :src="detailDraft.photo" :alt="detailDraft.name+'款式图'"/>
        </a-modal>
        <template v-if="selectedRound">
          <div class="sample-round-bar"><div class="sample-round-tabs"><button v-for="round in detailDraft.rounds" :key="round.id" type="button" :class="{active:round.id===selectedRoundId, 'is-preproduction':round.isPreproductionSample}" @click="selectedRoundId=round.id; selectedWorkKey='craft'">{{round.name}}<small>{{round.isPreproductionSample?'产前样':roundProgress(round).ready?'本轮已完成':roundProgress(round).completed+'/4 完成'}}</small></button><a-button v-if="detailDraft.status==='进行中' && can('create')" class="sample-add-round" shape="circle" size="small" :disabled="!roundProgress(detailDraft.rounds.at(-1)).ready" aria-label="新增空白轮次" title="新增空白轮次" @click="addBlankRound"><icon-plus/></a-button></div>
          <div v-if="(detailDraft.status === '进行中' && selectedRoundProgress.ready && can('archive')) || selectedRound.isPreproductionSample" class="sample-round-action"><a-popconfirm v-if="detailDraft.status==='进行中' && selectedRoundProgress.ready" content="确认将本轮归档为产前样？项目将进入已归档状态。" ok-text="确认产前样" cancel-text="取消" @ok="finishProject"><a-button type="primary">标记为产前样</a-button></a-popconfirm><span v-else-if="selectedRound.isPreproductionSample" class="sample-confirmed-label">已标记为产前样</span></div></div>
          <div class="sample-work-tabs" role="tablist" aria-label="本轮资料类型"><button v-for="work in workList" :key="work.key" type="button" role="tab" :aria-selected="selectedWorkKey===work.key" :class="{active:selectedWorkKey===work.key}" @click="selectedWorkKey=work.key">{{work.label}}<span class="sample-tab-status" :class="{'is-complete':selectedRound.works[work.key].status==='已完成'}">{{selectedRound.works[work.key].status==='已完成'? (work.key === 'sample' ? '已完成' : '已保存') : '待处理'}}</span></button></div>
          <a-card v-if="selectedWorkKey !== 'sample' || sampleUnlocked || selectedRound.works.sample.status === '已完成'" class="sample-work-panel">
            <a-textarea v-if="selectedWorkKey !== 'materials'" v-model="selectedRound.works[selectedWorkKey].content" :auto-size="{minRows:5,maxRows:10}" :placeholder="selectedWorkKey==='sample'?'记录本轮样衣结果、尺寸/外观问题或修改意见':'填写本轮'+workList.find(work=>work.key===selectedWorkKey)?.label+'内容'" :disabled="detailDraft.status==='已归档' || !canWork()"/>
            <div v-if="selectedWorkKey==='materials'">
              <small v-if="selectedRound.works.materials.importedCount" class="sample-bom-source">已从报价单带入 {{selectedRound.works.materials.importedCount}} 项物料</small>
              <div class="quote-editor-table-scroll">
                <table class="quote-cost-table sample-bom-table" aria-label="物料清单">
                  <colgroup><col class="bom-category"/><col/><col/><col/><col class="bom-number"/><col class="bom-unit"/><col class="bom-action"/></colgroup>
                  <thead><tr><th>类别</th><th>物料名称</th><th>规格</th><th>供应商</th><th>单件用量</th><th>单位</th><th>操作</th></tr></thead>
                  <tbody v-for="{category, rows} in bomGroups" :key="category">
                    <tr v-for="(item, index) in rows.length ? rows : [null]" :key="item?.id || category">
                      <th v-if="index===0" :rowspan="rows.length || 1" scope="rowgroup" class="quote-cost-category">
                        <div>{{ category }}<button type="button" class="quote-inline-action" :aria-label="'添加'+category+'行'" :disabled="detailDraft.status==='已归档' || !canWork()" @click="addBomItem(category)">＋</button></div>
                      </th>
                      <template v-if="item">
                        <td><MaterialNameInput v-model="item.name" :category="item.category" :assets="state.assets" :disabled="detailDraft.status==='已归档' || !canWork()" @select="selectMaterial(item, $event)" @create="createMaterial(item)"/></td><td><a-input v-model="item.spec" placeholder="请输入规格" :disabled="detailDraft.status==='已归档' || !canWork()"/></td><td><a-input v-model="item.supplier" placeholder="请输入供应商" :disabled="detailDraft.status==='已归档' || !canWork()"/></td><td><a-input-number v-model="item.amount" :min="0" placeholder="请输入用量" :disabled="detailDraft.status==='已归档' || !canWork()"/></td><td><a-select v-model="item.unit" allow-create :disabled="detailDraft.status==='已归档' || !canWork()"><a-option>米</a-option><a-option>公斤</a-option><a-option>个</a-option><a-option>条</a-option><a-option>件</a-option></a-select></td>
                        <td><button type="button" class="quote-inline-action" :aria-label="'移除'+(item.name || category)" :disabled="detailDraft.status==='已归档' || !canWork()" @click="removeBomItem(item.id)">×</button></td>
                      </template>
                      <td v-else colspan="6" class="sample-bom-empty">暂无{{category}}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
            <div class="sample-work-attachments"><label class="sample-attachment-upload">{{selectedWorkKey==='sample'?'上传样衣照片':'上传附件'}}<input type="file" :accept="selectedWorkKey==='sample'?'image/*':'image/*,.pdf,.doc,.docx,.xls,.xlsx'" multiple :disabled="detailDraft.status==='已归档' || !canWork()" @change="addWorkAttachments(selectedWorkKey,$event)"/></label><div v-for="file in selectedRound.works[selectedWorkKey].attachments" :key="file.id" class="sample-attachment-row"><a v-if="file.data" :href="file.data" target="_blank" :download="file.name">{{file.name}}</a><span v-else>{{file.name}}</span><a-button type="text" size="small" :disabled="detailDraft.status==='已归档' || !canWork()" @click="removeWorkAttachment(selectedWorkKey,file.id)">移除</a-button></div></div>
            <div class="sample-work-footer"><small>{{selectedRound.works[selectedWorkKey].updatedAt?'最近更新 '+new Date(selectedRound.works[selectedWorkKey].updatedAt).toLocaleString('zh-CN'):'尚未更新'}}</small><a-space v-if="detailDraft.status==='进行中' && canWork()"><a-button v-if="selectedWorkKey !== 'sample' && detailDraft.rounds.findIndex(round=>round.id===selectedRoundId)>0" @click="copyPreviousWork">复制上一轮{{workList.find(work=>work.key===selectedWorkKey)?.label}}</a-button><a-button type="primary" :loading="saving" @click="saveWork">{{ selectedWorkKey === 'sample' ? '保存样衣结果' : '保存本区资料' }}</a-button></a-space></div>
          </a-card>
          <a-alert v-else>请先分别保存工艺资料、版型与尺寸、物料清单，再制作样衣。</a-alert>
        </template>
    </section>`
};
