import { computed, ref, watch } from 'vue';
import { Message } from '@arco-design/web-vue';
import { can } from './demoPermissions.js';
import { belongsTo } from './assetRelations.js';
import { newId, logAction, saveState } from './quotationStore.js';
import { purchaseDate } from './purchaseOrderModel.js';
import { parseQuoteSizes } from './quotationMatrix.js';

export const stages = ['待生产', '生产完成', '发货完成'];
export const items = order => order.lines || [{ name: order.name, sampleId: order.sampleId, quoteId: order.sourceQuoteId, quantityMode: 'total', totalQuantity: order.quantity, unitPrice: order.unitPrice }];
export const statusOf = order => stages.includes(order.status) ? order.status : order.status === '已交付' ? stages[2] : stages[0];
export const count = line => line.quantityMode === 'matrix' ? (line.colors || []).reduce((sum, color) => sum + color.sizes.reduce((n, cell) => n + (Number(cell.quantity) || 0), 0), 0) : Number(line.totalQuantity) || 0;
const copy = value => JSON.parse(JSON.stringify(value));

export default {
  props: { state: Object, entry: Object },
  emits: ['close'],
  setup({state, entry}, {emit}) {
    const allowed = key => can(state, 'order.' + key);
    const customers = computed(() => state.assets.filter(a => a.category === '客户'));
    const orders = computed(() => state.productionOrders);
    const samples = computed(() => state.sampleProjects.flatMap(project => (project.rounds || [])
      .filter(round => round.id === project.preproductionRoundId || round.isPreproductionSample)
      .map(round => ({ project, round, id: project.id + ':' + round.id }))));
    const detail = ref(entry || null), preview = ref(null), draft = ref(null), picker = ref(false);
    const source = ref('quote'), term = ref(''), expanded = ref(''), page = ref(1), selected = ref({});
    const active = ref('');
    const eligible = ref(true);
    const range = ref([]);
    const currentLine = computed(() => draft.value?.lines.find(line => line.sampleId === active.value) || draft.value?.lines[0]);
    const missing = line => !validQty(line) || !Number.isFinite(line.unitPrice) || line.unitPrice < 0;
    const search = ref(''), filter = ref(''), dates = ref([]);
    const rows = computed(() => orders.value.filter(order => {
      const date = order.date || purchaseDate(order.createdAt || '');
      return [order.id, order.customer, ...items(order).map(line => line.name)].join(' ').toLowerCase().includes(search.value.trim().toLowerCase())
        && (!filter.value || statusOf(order) === filter.value) && (!dates.value?.length || (date >= dates.value[0] && date <= dates.value[1]));
    }));
    const start = (history = null) => {
      if (!(history ? allowed('repeat') : allowed('create') || allowed('repeat'))) return;
      const customer = history && customers.value.find(a => belongsTo(history, a, 'customer'));
      draft.value = { customerId: customer?.id || '', date: purchaseDate(), lines: [] };
      active.value = '';
      if (history) { openPicker(); source.value = 'history'; term.value = history.id; }
    };
    const openPicker = () => {
      source.value = allowed('create') ? 'quote' : 'history';
      term.value = ''; expanded.value = ''; page.value = 1; selected.value = {}; eligible.value = true; range.value = []; picker.value = true;
    };
    const candidates = computed(() => {
      const key = term.value.trim().toLowerCase();
      const matches = value => value.toLowerCase().includes(key);
      const hasCustomer = customer => !draft.value?.customerId || draft.value.customerId === customer.id;
      const forCustomer = customer => samples.value.filter(sample => belongsTo(sample.project, customer, 'customer'));
      const option = (line, refs, origin) => ({line, refs, origin});
      const result = [];
      for (const customer of customers.value.filter(hasCustomer)) {
        const refs = forCustomer(customer);
        if (source.value === 'sample') {
          for (const ref of refs) result.push({id:ref.id, customer, label:ref.project.name, date:ref.round.createdAt, options:[option({}, [ref], ref.round.name)]});
        } else if (source.value === 'quote') {
          for (const quote of (customer.quotationHistory || []).filter(q => q.status === 'confirmed')) {
            const options = (quote.styles?.length ? quote.styles : [quote]).map(style => option(
              {...style, name:style.style, quoteId:quote.id}, refs.filter(r => r.project.quoteId === quote.id && (
                r.project.styleId === style.id || (style.styleNumber && r.project.styleNumber === style.styleNumber)
              )), quote.quoteNumber || quote.id));
            result.push({id:quote.id, customer, label:quote.quoteNumber || quote.id, date:quote.updatedAt || quote.savedAt, options});
          }
        } else {
          for (const order of orders.value.filter(o => belongsTo(o, customer, 'customer'))) {
            const options = items(order).map(line => {
              const exact = refs.filter(r => r.id === line.sampleId);
              return option({...line, sourceOrderId:order.id}, exact.length ? exact : refs.filter(r =>
                line.styleNumber ? r.project.styleNumber === line.styleNumber : r.project.name === line.name), order.id);
            });
            result.push({id:order.id, customer, label:order.id, date:order.date || order.createdAt, options});
          }
        }
      }
      return result.filter(row => (draft.value?.customerId || key) && matches([row.label,row.customer.name,...row.options.flatMap(o =>
        [o.line.name,o.line.styleNumber,...o.refs.map(r => r.project.styleNumber)])].join(' ')))
        .sort((a,b) => Number(b.label.toLowerCase() === key) - Number(a.label.toLowerCase() === key) || String(b.date || '').localeCompare(String(a.date || '')));
    });
    const duplicate = id => draft.value?.lines.some(line => line.sampleId === id);
    const visibleGroups = computed(() => candidates.value.filter(group => {
      const date = purchaseDate(group.date || '');
      return (!eligible.value || group.options.some(option => option.refs.length))
        && (!range.value?.length || (date >= range.value[0] && date <= range.value[1]));
    }));
    const groupPage = computed(() => visibleGroups.value.slice((page.value-1)*10,page.value*10));
    const currentGroup = computed(() => visibleGroups.value.find(group => group.label.toLowerCase() === term.value.trim().toLowerCase())
      || groupPage.value.find(group => group.id === expanded.value) || groupPage.value[0]);
    watch([term, source, eligible, range], () => { page.value = 1; expanded.value = ''; });
    const selection = computed(() => Object.values(selected.value));
    const choose = (group, option, index, id) => {
      const key = source.value + ':' + group.id + ':' + index;
      if (!id) { delete selected.value[key]; return; }
      const sample = option.refs.find(ref => ref.id === id);
      if (!sample || duplicate(id) || selection.value.some(item => item.sample.id === id && item.key !== key)) return;
      if (selection.value.some(item => item.key !== key && item.customer.id !== group.customer.id)) {
        return Message.warning('一张大货订单只对应一个客户。');
      }
      selected.value[key] = {key, sample, customer:group.customer, line:option.line, origin:option.origin, channel:source.value};
    };
    const chosenId = (group,index) => selected.value[source.value + ':' + group.id + ':' + index]?.sample.id;
    const unavailable = id => duplicate(id) || selection.value.some(item => item.sample.id === id);
    const add = () => {
      if (!draft.value || !selection.value.length) return;
      const customerId = draft.value.customerId || selection.value[0].customer.id;
      if (selection.value.some(item => item.customer.id !== customerId
        || !allowed(item.line.sourceOrderId ? 'repeat' : 'create')
        || !samples.value.some(sample => sample.id === item.sample.id))) return;
      const additions = selection.value.map(({sample,line,origin}) => ({
        name:sample.project.name, styleNumber:sample.project.styleNumber, photo:sample.project.photo,
        sampleId:sample.id, quoteId:line.quoteId || sample.project.quoteId, sourceOrderId:line.sourceOrderId || '',
        origin, quantityMode:line.quantityMode || 'total', totalQuantity:line.totalQuantity ?? null,
        colors:copy(line.colors || []), unitPrice:null
      }));
      draft.value.customerId = customerId;
      if (!currentLine.value) active.value = additions[0].sampleId;
      draft.value.lines.push(...additions);
      picker.value = false;
    };
    const sizesFor = line => [...new Set(line.colors.flatMap(color => color.sizes.map(cell => cell.size)))];
    const setSizes = (line, text) => {
      const sizes = parseQuoteSizes(text);
      if (!sizes) return Message.warning('请输入有效的尺码范围或列表。');
      if (!line.colors.length) line.colors.push({name:'', sizes:[]});
      for (const color of line.colors) {
        if (color.sizes.some(cell => !sizes.includes(cell.size) && Number(cell.quantity) > 0)) {
          return Message.warning('请先清空将移除尺码的数量。');
        }
      }
      line.colors.forEach(color => editSizes(color, sizes.join('、')));
    };
    const cellFor = (color,size) => color.sizes.find(cell => cell.size === size);
    const writeCell = (color,size,value) => {
      const cell = cellFor(color,size);
      if (cell) cell.quantity = value;
      else color.sizes.push({size,quantity:value});
    };
    const editSizes = (color, text) => {
      const sizes = parseQuoteSizes(text);
      if (!sizes) return Message.warning('请输入有效的尺码范围或列表。');
      color.sizes = sizes.map(size => ({size, quantity:color.sizes.find(cell => cell.size === size)?.quantity ?? null}));
    };
    const validQty = line => {
      const whole = value => Number.isSafeInteger(value) && value >= 0;
      return count(line) > 0 && (line.quantityMode === 'matrix'
        ? line.colors.every(color => color.sizes.every(cell => cell.quantity == null || whole(cell.quantity)))
        : whole(line.totalQuantity));
    };
    const save = () => {
      const value = draft.value;
      const customer = customers.value.find(a => a.id === value.customerId);
      if (!customer || !value.date || !value.lines.length) return Message.warning('请填写客户、下单日期并添加款式。');
      if (!value.lines.every(line => allowed(line.sourceOrderId ? 'repeat' : 'create')
        && samples.value.some(s => s.id === line.sampleId && belongsTo(s.project, customer, 'customer'))
        && validQty(line) && Number.isFinite(line.unitPrice) && line.unitPrice >= 0)) {
        return Message.warning('请核对产前样、数量和手填成交单价。');
      }
      const order = {...copy(value), customer:customer.name, id:newId('DH').toUpperCase(), status:stages[0],
        name:value.lines.map(line => line.name).join('、'), quantity:value.lines.reduce((n,line) => n+count(line),0), createdAt:new Date().toISOString()};
      orders.value.unshift(order); logAction(state,'新建大货订单',order.id); saveState(state);
      draft.value = null; detail.value = orders.value[0];
    };
    const next = order => stages[stages.indexOf(statusOf(order)) + 1];
    const canAdvance = order => next(order) && allowed(statusOf(order) === stages[0] ? 'produce' : 'ship');
    const advance = order => {
      const current = orders.value.find(item => item.id === order.id);
      if (!current || !canAdvance(current)) return;
      current.status = next(current);
      logAction(state,'大货订单标记' + current.status,current.id); saveState(state);
    };
    const close = () => { detail.value = null; if (entry) emit('close'); };
    const openLinked = path => window.open(location.origin + location.pathname + path, '_blank', 'noopener,noreferrer');
    const sampleFor = line => samples.value.find(sample => sample.id === line.sampleId);
    const roundPhoto = sample => sample?.round.works?.sample?.attachments?.find(file =>
      file.type?.startsWith('image/') && file.data)?.data || sample?.round.cover || '';
    const samplePhoto = line => roundPhoto(sampleFor(line));
    const optionSample = (group, option, index) => option.refs.find(ref => ref.id === chosenId(group,index))
      || (option.refs.length === 1 ? option.refs[0] : null);
    const sourceLabel = line => line.origin || line.sourceOrderId
      || customers.value.flatMap(customer => customer.quotationHistory || [])
        .find(quote => quote.id === line.quoteId)?.quoteNumber
      || sampleFor(line)?.project.quoteNumber || '';
    return {openLinked, roundPhoto, optionSample, samplePhoto, sourceLabel, active, eligible, range, currentLine, missing, visibleGroups, groupPage, currentGroup, selection, choose, chosenId, unavailable, sizesFor, setSizes, cellFor, writeCell, entry, allowed, customers, rows, search, filter, dates, stages, items, statusOf, count, purchaseDate, detail, preview, draft, picker, source, term, expanded, page, selected, candidates, duplicate, start, openPicker, add, editSizes, save, next, canAdvance, advance, close, sampleFor};
  },
  template: `
  <section v-if="!entry && !draft" class="vue-module-page list-module-page bulk-orders">
    <div class="vue-page-toolbar business-filter-toolbar"><div class="business-filter-main">
      <a-input v-model="search" allow-clear placeholder="搜索订单号、客户或款式"/>
      <a-select v-model="filter" aria-label="订单状态"><a-option value="">全部状态</a-option><a-option v-for="status in stages" :key="status">{{status}}</a-option></a-select>
      <a-range-picker v-model="dates" value-format="YYYY-MM-DD"/>
    </div><a-button v-if="allowed('create') || allowed('repeat')" type="primary" @click="start()">新建大货订单</a-button></div>
    <a-table :data="rows" row-key="id" :pagination="{pageSize:10}">
      <template #columns>
        <a-table-column title="订单号"><template #cell="{record}"><a-button type="text" @click="detail=record">{{record.id}}</a-button></template></a-table-column>
        <a-table-column title="客户" data-index="customer"/>
        <a-table-column title="下单日期"><template #cell="{record}">{{record.date || purchaseDate(record.createdAt || '') || '—'}}</template></a-table-column>
        <a-table-column title="款式数"><template #cell="{record}">{{items(record).length}}</template></a-table-column>
        <a-table-column title="总件数" data-index="quantity"/>
        <a-table-column title="状态"><template #cell="{record}"><a-tag>{{statusOf(record)}}</a-tag></template></a-table-column>
      </template>
    </a-table>
  </section>
  <section v-if="draft" class="vue-module-page list-module-page bulk-editor">
    <a-button type="text" @click="draft=null">{{detail ? '返回订单详情' : '返回大货订单'}}</a-button>
    <header class="bulk-toolbar bulk-order-header"><h2>新建大货订单</h2>
      <label>客户 <a-select v-model="draft.customerId" allow-search :disabled="!!draft.lines.length" placeholder="选择客户"><a-option v-for="customer in customers.filter(c => c.active !== false || c.id === draft.customerId)" :key="customer.id" :value="customer.id">{{customer.name}}</a-option></a-select></label>
      <label>下单日期 <a-date-picker v-model="draft.date" value-format="YYYY-MM-DD"/></label></header>
    <div class="bulk-workspace" :class="{'is-empty':!currentLine}">
      <aside v-if="currentLine" class="bulk-style-nav"><div class="bulk-toolbar"><strong>款式 · {{draft.lines.length}}</strong><a-button size="small" @click="openPicker">＋ 添加款式</a-button></div>
        <button v-for="line in draft.lines" :key="line.sampleId" type="button" class="bulk-choice" :aria-pressed="currentLine===line" @click="active=line.sampleId">
          <img v-if="samplePhoto(line) || line.photo" :src="samplePhoto(line) || line.photo" :alt="samplePhoto(line) ? '样衣照片' : '款式参考图'" :title="samplePhoto(line) ? '样衣照片' : '款式参考图'"/><span><strong>{{line.name}}</strong><small>{{line.styleNumber || '—'}} · {{count(line)}} 件</small><small>{{missing(line) ? '待补录' : '已填写'}}</small></span>
        </button>
      </aside>
      <div v-if="!currentLine" class="bulk-empty"><a-empty description="暂无款式"><a-button type="primary" @click="openPicker">添加款式</a-button></a-empty></div>
      <a-card v-else :key="currentLine.sampleId" :title="currentLine.name + ' · ' + (currentLine.styleNumber || '')">
        <template #extra><a-button type="text" @click="draft.lines=draft.lines.filter(line=>line!==currentLine)">移除款式</a-button></template>
        <div class="bulk-toolbar"><span>{{currentLine.origin}}</span><a-button type="text" @click="preview=sampleFor(currentLine)">查看样衣资料</a-button></div>
        <div class="bulk-toolbar">
          <label>成交单价 <a-input-number v-model="currentLine.unitPrice" :min="0" placeholder="手填单价"/></label>
          <a-radio-group v-model="currentLine.quantityMode" type="button"><a-radio value="total">按总数</a-radio><a-radio value="matrix">尺码规格表</a-radio></a-radio-group>
          <label v-if="currentLine.quantityMode==='total'">数量 <a-input-number v-model="currentLine.totalQuantity" :min="1" :step="1"/></label>
        </div>
        <template v-if="currentLine.quantityMode==='matrix'">
          <div class="bulk-toolbar"><label>尺码范围 <a-input :key="sizesFor(currentLine).join('、')" :default-value="sizesFor(currentLine).join('、')" placeholder="如 140、150 或 XS–3XL" @change="setSizes(currentLine,$event)"/></label>
            <a-button @click="currentLine.colors.push({name:'',sizes:sizesFor(currentLine).map(size=>({size,quantity:null}))})">添加颜色</a-button></div>
          <div v-if="sizesFor(currentLine).length" class="quote-editor-table-scroll">
            <table class="quote-matrix-table bulk-matrix"><thead><tr><th>尺码</th><th v-for="(color,i) in currentLine.colors" :key="i"><a-input v-model="color.name" placeholder="颜色（选填）"/><a-button type="text" size="small" @click="currentLine.colors.splice(i,1)">移除</a-button></th></tr></thead>
            <tbody><tr v-for="size in sizesFor(currentLine)" :key="size"><th scope="row">{{size}}</th><td v-for="(color,i) in currentLine.colors" :key="i"><input type="number" min="0" step="1" :aria-label="(color.name || '颜色'+(i+1))+' '+size+' 数量'" :value="cellFor(color,size)?.quantity ?? ''" @input="writeCell(color,size,$event.target.value===''?null:Number($event.target.value))"/></td></tr></tbody></table>
          </div>
        </template>
      </a-card>
    </div>
    <footer class="sample-modal-actions bulk-footer"><span>共 {{draft.lines.length}} 款 · {{draft.lines.reduce((sum,line)=>sum+count(line),0)}} 件<span v-if="draft.lines.some(missing)"> · {{draft.lines.filter(missing).length}} 款待补录</span></span><a-button @click="draft=null">取消</a-button><a-button type="primary" :disabled="!draft.lines.length" @click="save">创建大货订单</a-button></footer>
  </section>
  <a-modal v-model:visible="picker" :width="1040" :title="'添加款式' + (draft?.customerId ? ' · ' + customers.find(c=>c.id===draft.customerId)?.name : '')" :footer="false" modal-class="bulk-picker">
    <div v-if="draft">
      <div class="bulk-selected">
        <strong>已选 {{selection.length}} 款</strong>
        <div v-if="selection.length" class="bulk-selected-strip" tabindex="0" aria-label="已选款式">
          <div v-for="item in selection" :key="item.key" class="bulk-selected-card">
            <img v-if="roundPhoto(item.sample) || item.sample.project.photo" :src="roundPhoto(item.sample) || item.sample.project.photo" :title="roundPhoto(item.sample) ? '样衣照片' : '款式参考图'" alt=""/>
            <span><strong :title="item.sample.project.name">{{item.sample.project.name}}</strong>
              <small>{{({quote:'报价',sample:'产前样',history:'历史大货'})[item.channel]}} · {{item.origin}}</small></span>
            <a-button type="text" size="mini" :aria-label="'移除'+item.sample.project.name" @click="delete selected[item.key]">×</a-button>
          </div>
        </div>
      </div>
      <a-tabs v-model:active-key="source" @change="term='';range=[]">
        <a-tab-pane v-if="allowed('create')" key="quote" title="从报价单找"/><a-tab-pane v-if="allowed('create')" key="sample" title="从产前样找"/><a-tab-pane v-if="allowed('repeat')" key="history" title="从历史大货找"/>
      </a-tabs>
      <div class="bulk-picker-body">
        <aside class="bulk-picker-sidebar">
        <div class="bulk-toolbar bulk-search"><a-input v-model="term" allow-clear :placeholder="source==='quote'?'粘贴报价单号，或输入客户、款式名或编号':source==='sample'?'搜索客户、款式名或编号':'粘贴大货单号，或搜索客户及款式'"/>
          <a-range-picker v-model="range" value-format="YYYY-MM-DD"/><a-checkbox v-model="eligible">仅看可选</a-checkbox></div>
          <div class="bulk-picker-scroll">
            <strong>{{source === 'quote' ? '报价单' : source === 'sample' ? '产前样' : '历史大货'}} · {{visibleGroups.length}} {{source==='sample'?'款':'张'}}</strong>
            <button v-for="group in groupPage" :key="group.id" type="button" class="bulk-choice" :aria-pressed="currentGroup?.id===group.id" @click="expanded=group.id">
              <span><strong>{{group.label}}</strong><small v-if="source==='sample'">{{group.options[0].refs[0].project.styleNumber}} · {{group.options[0].origin}}</small><small v-else>{{draft.customerId ? '' : group.customer.name+' · '}}{{purchaseDate(group.date || '')}} · {{group.options.filter(o=>o.refs.length).length}} 款可选</small></span></button>
            </div>
            <a-pagination v-if="visibleGroups.length>10" v-model:current="page" :total="visibleGroups.length" :page-size="10" simple/>
          </aside>
          <div class="bulk-picker-scroll">
            <strong v-if="currentGroup">{{currentGroup.label}} · {{source==='sample'?'产前样':'款式'}}</strong>
            <a-empty v-else :description="draft.customerId || term ? '暂无匹配记录' : '先搜索单号、客户或款式'"/>
            <template v-for="group in currentGroup ? [currentGroup] : []" :key="group.id">
              <template v-for="(option,i) in group.options" :key="i">
                <div v-if="!eligible || option.refs.length" class="bulk-option">
                  <img v-if="roundPhoto(optionSample(group,option,i)) || option.line.photo || option.refs[0]?.project.photo" :src="roundPhoto(optionSample(group,option,i)) || option.line.photo || option.refs[0]?.project.photo" :title="roundPhoto(optionSample(group,option,i)) ? '样衣照片' : '款式参考图'" alt=""/>
                  <strong>{{option.line.name || option.refs[0]?.project.name}}</strong><small>{{option.line.styleNumber || option.refs[0]?.project.styleNumber}}</small>
                  <span v-if="!option.refs.length">暂无产前样</span>
                  <span v-else-if="!chosenId(group,i) && option.refs.every(ref=>unavailable(ref.id))">已选或已加入</span>
                  <a-select v-else-if="option.refs.length>1" :model-value="chosenId(group,i)" allow-clear placeholder="选择产前样" @change="choose(group,option,i,$event)">
                    <a-option v-for="ref in option.refs" :key="ref.id" :value="ref.id" :disabled="unavailable(ref.id) && chosenId(group,i)!==ref.id">{{ref.round.name}} · {{ref.project.id}}</a-option>
                  </a-select>
                  <a-checkbox v-else :model-value="!!chosenId(group,i)" @change="choose(group,option,i,$event?option.refs[0].id:'')">{{option.refs[0].round.name}}产前样</a-checkbox>
                  <a-button v-if="option.refs.length===1 || chosenId(group,i)" type="text" @click="preview=option.refs.find(ref=>ref.id===chosenId(group,i)) || option.refs[0]">预览</a-button>
                </div>
              </template>
            </template>
          </div>
        </div>
      <div class="sample-modal-actions"><a-button @click="picker=false">取消</a-button><a-button type="primary" :disabled="!selection.length" @click="add">加入 {{selection.length}} 款</a-button></div>
    </div>
  </a-modal>
  <a-modal :visible="!!detail && !draft" :width="900" :title="'大货订单 · '+(detail?.id || '')" :footer="false" @cancel="close">
    <template v-if="detail"><div class="bulk-toolbar"><strong>{{detail.customer}}</strong><span>{{detail.date || purchaseDate(detail.createdAt || '')}}</span><a-tag>{{statusOf(detail)}}</a-tag></div>
      <a-card v-for="(line,i) in items(detail)" :key="i" :title="line.name" class="bulk-line">
        <div class="bulk-toolbar"><figure v-if="samplePhoto(line) || line.photo || sampleFor(line)?.project.photo" class="bulk-order-thumb"><img :src="samplePhoto(line) || line.photo || sampleFor(line)?.project.photo" :alt="line.name"/><figcaption>{{samplePhoto(line) ? '样衣照片' : '款式参考图'}}</figcaption></figure><span v-else class="bulk-order-thumb">暂无图片</span><span v-if="line.styleNumber || sampleFor(line)?.project.styleNumber">款式编号 {{line.styleNumber || sampleFor(line)?.project.styleNumber}}</span><button v-if="line.quoteId" type="button" class="bulk-linked-source" @click="openLinked('#quotation-preview/'+encodeURIComponent(line.quoteId))">来源报价 {{sourceLabel(line) || '查看'}} ↗</button>
          <button v-else-if="line.sourceOrderId" type="button" class="bulk-linked-source" @click="openLinked('#bulk-order/'+encodeURIComponent(line.sourceOrderId))">翻单来源 {{line.sourceOrderId}} ↗</button>
          <span v-else-if="sourceLabel(line)">来源 {{sourceLabel(line)}}</span><span>{{count(line)}} 件</span><span>成交单价 {{line.unitPrice == null ? '—' : '¥'+line.unitPrice}}</span>
          <a-button v-if="sampleFor(line)" type="text" @click="preview=sampleFor(line)">查看样衣资料</a-button><span v-else>暂无产前样资料</span></div>
        <div v-if="line.quantityMode==='matrix'" v-for="(color,j) in line.colors" :key="j">{{color.name || '尺码'}} · {{color.sizes.map(cell=>cell.size+'：'+(cell.quantity ?? '—')).join('　')}}</div>
      </a-card>
      <div class="sample-modal-actions"><a-button v-if="allowed('repeat')" @click="start(detail)">从此单翻单</a-button><a-popconfirm v-if="canAdvance(detail)" :content="'确认标记'+next(detail)+'？'" @ok="advance(detail)"><a-button type="primary">标记{{next(detail)}}</a-button></a-popconfirm></div>
    </template>
  </a-modal>
  <a-modal :visible="!!preview" :width="760" title="产前样资料" :footer="false" @cancel="preview=null">
    <template v-if="preview">
      <h3>{{preview.project.name}} · {{preview.round.name}}</h3>
      <a-card v-for="(label,key) in {sample:'样衣结果',craft:'工艺资料',pattern:'版型与尺寸',materials:'物料清单'}" :key="key" :title="label" class="bulk-line">
        <p v-if="preview.round.works?.[key]?.content">{{preview.round.works[key].content}}</p>
        <div v-for="file in preview.round.works?.[key]?.attachments || []" :key="file.id || file.name">
          <img v-if="file.type?.startsWith('image/') && file.data" class="bulk-sample-photo" :src="file.data" :alt="file.name"/>
          <a v-else-if="file.data" :href="file.data" :download="file.name">{{file.name}}</a>
        </div>
        <div v-for="material in preview.round.works?.[key]?.bomItems || []" :key="material.id || material.name">{{material.category}} · {{material.name}} · {{material.spec || '—'}} · {{material.amount ?? '—'}} {{material.unit || ''}} · {{material.supplier || '—'}}</div>
      </a-card>
    </template>
  </a-modal>`
};
