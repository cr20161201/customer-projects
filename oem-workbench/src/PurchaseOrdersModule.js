import { can as hasGrant } from './demoPermissions.js';
import { assetId } from './assetRelations.js';
import { computed, ref, watch } from 'vue';
import { Message } from '@arco-design/web-vue';
import MaterialNameInput from './MaterialNameInput.js';
import { logAction, newId, saveState } from './quotationStore.js';
import { normalizePurchase, purchaseDate, purchaseStages, purchaseValidation } from './purchaseOrderModel.js';

const copy = value => JSON.parse(JSON.stringify(value));
const columns = [
  { title: '采购单号', slotName: 'id' }, { title: '供应商', slotName: 'supplier' },
  { title: '采购日期', slotName: 'date' }, { title: '物料项数', slotName: 'count' },
  { title: '整单金额', slotName: 'total' }, { title: '状态', dataIndex: 'status' },
  { title: '操作', slotName: 'actions' }
];
const units = ['米', '码', '公斤', 'kg', '个', '条', '件', '卷', '套'];
const emptyLine = () => ({ id: newId('POL'), category: '面料', name: '', spec: '', unit: '', quantity: null, unitPrice: null, amount: null, received: null, stocked: null });
const money = value => value == null || value === '' ? '—' : '¥' + Number(value).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default {
  components: { MaterialNameInput },
  props: { state: { type: Object, required: true }, entryOrder: Object },
  emits: ['create-material', 'closed'],
  setup(props, { emit }) {
    const { state } = props;
    const can = permission => hasGrant(state, 'purchase.' + permission);
    const canPrice = () => can('money') && can('price');
    const query = ref('');
    const status = ref('');
    const supplier = ref('');
    const filters = ref({});
    const mode = ref('detail');
    const visible = ref(false);
    const reading = ref(false);
    const draft = ref(null);
    const records = computed(() => (state.purchases || []).map(normalizePurchase));
    const availableSuppliers = computed(() => state.assets.filter(asset => asset.category === '供应商' && asset.active !== false).map(asset => asset.name));
    const suppliers = computed(() => [...new Set([...availableSuppliers.value, ...records.value.map(record => record.supplier)].filter(Boolean))]);
    const apply = () => { filters.value = { term: query.value.trim().toLowerCase(), status: status.value, supplier: supplier.value }; };
    const clear = () => { query.value = ''; status.value = ''; supplier.value = ''; apply(); };
    const filtered = computed(() => records.value.filter(order => {
      const terms = [order.id, order.supplier, ...order.lines.map(line => line.name)].join(' ').toLowerCase();
      return terms.includes(filters.value.term || '') && (!filters.value.status || order.status === filters.value.status)
        && (!filters.value.supplier || order.supplier === filters.value.supplier);
    }));
    const open = (record, action = 'detail') => {
      if (!can('view') || (action === 'edit' && !can('edit'))
        || (action === 'counts' && !can('received') && !can('stocked'))) return;
      mode.value = action;
      draft.value = record ? copy(record) : {
        id: '', supplier: '', date: purchaseDate(), totalAmount: null, note: '',
        status: purchaseStages[0], lines: [emptyLine()], attachments: []
      };
      visible.value = true;
    };
    if (props.entryOrder) open(props.entryOrder);
    watch(visible, value => { if (!value && props.entryOrder) emit('closed'); });
    const save = () => {
      const value = draft.value;
      const original = records.value.find(order => order.id === value.id);
      if (!canPrice()) {
        value.totalAmount = original?.totalAmount ?? null;
        for (const line of value.lines) {
          const previous = original?.lines.find(item => item.id === line.id);
          line.unitPrice = previous?.unitPrice ?? null;
          line.amount = previous?.amount ?? null;
        }
      }
      if (reading.value || !can('view') || !can('edit')) return;
      const error = purchaseValidation(value);
      if (error) { Message.warning(error); return; }
      const now = new Date().toISOString();
      const isNew = !value.id;
      const supplierId = original?.supplier === value.supplier && original.supplierId
        ? original.supplierId : assetId(state, '供应商', value.supplier);
      const record = { ...copy(value), supplierId, id: value.id || newId('PO').toUpperCase(), createdAt: value.createdAt || now, updatedAt: now };
      if (isNew) { state.purchases.unshift(record); clear(); }
      else {
        const index = state.purchases.findIndex(item => item.id === value.id);
        if (index < 0) return;
        state.purchases[index] = record;
      }
      logAction(state, isNew ? '新建采购单' : '更新采购单', record.id);
      saveState(state);
      open(record);
    };
    const nextStatus = order => purchaseStages[purchaseStages.indexOf(order.status) + 1];
    const advance = () => {
      if (!can('view') || !can('advance')) return;
      const index = state.purchases.findIndex(item => item.id === draft.value.id);
      if (index < 0) return;
      const record = copy(normalizePurchase(state.purchases[index]));
      const next = nextStatus(record);
      if (!next) return;
      record.status = next;
      record.updatedAt = new Date().toISOString();
      if (next === '已完成') record.completedAt = record.updatedAt;
      state.purchases[index] = record;
      logAction(state, '采购单标为' + next, record.id);
      saveState(state);
      open(record);
    };
    const saveCounts = () => {
      if (!can('view') || (!can('received') && !can('stocked'))) return;
      const index = state.purchases.findIndex(item => item.id === draft.value.id);
      if (index < 0) return;
      const record = copy(normalizePurchase(state.purchases[index]));
      for (const line of record.lines) {
        const changed = draft.value.lines.find(item => item.id === line.id);
        if (!changed) continue;
        if (can('received')) line.received = changed.received ?? null;
        if (can('stocked')) line.stocked = changed.stocked ?? null;
      }
      record.updatedAt = new Date().toISOString();
      state.purchases[index] = record;
      logAction(state, '登记采购实收与入库', record.id);
      saveState(state);
      open(record);
    };
    const fillMaterial = (line, asset) => {
      line.name = asset.name;
      line.spec = asset.spec || '';
      line.unit = asset.unit || '';
    };
    const createMaterial = line => emit('create-material', { ...line, supplier: draft.value.supplier }, asset => fillMaterial(line, asset));
    const readAttachments = async event => {
      const input = event.target;
      const target = draft.value;
      reading.value = true;
      try {
        const files = await Promise.all(Array.from(input.files || []).map(file => new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve({ id: newId('FILE'), name: file.name, data: reader.result });
          reader.onerror = reject;
          reader.readAsDataURL(file);
        })));
        if (visible.value && draft.value === target) target.attachments.push(...files);
      } catch { Message.error('附件读取失败，请重试。'); }
      finally { reading.value = false; input.value = ''; }
    };
    const cancel = () => {
      const original = records.value.find(order => order.id === draft.value.id);
      if (original) open(original);
      else visible.value = false;
    };
    const legacy = computed(() => draft.value?.lines.some(line => line.legacyShipped != null || line.legacyWarehouseReceived != null));
    return { state, can, canPrice, query, status, supplier, suppliers, availableSuppliers, filtered, apply, clear, columns,
      purchaseStages, units, emptyLine, money, mode, visible, reading, draft, open, save, nextStatus, advance,
      saveCounts, cancel, fillMaterial, createMaterial, readAttachments, legacy };
  },
  template: `
  <section v-if="!entryOrder" class="business-module-panel vue-module-page list-module-page purchase-records-page">
    <h1 class="sr-only">采购单</h1>
    <div class="vue-page-toolbar business-filter-toolbar">
      <div class="business-filter-main">
        <a-input v-model="query" allow-clear placeholder="搜索采购单号、供应商或物料" @press-enter="apply"/>
        <a-select v-model="status" aria-label="采购状态筛选">
          <a-option value="">全部状态</a-option><a-option v-for="value in purchaseStages" :key="value">{{value}}</a-option>
        </a-select>
        <a-select v-model="supplier" aria-label="供应商筛选" allow-search>
          <a-option value="">全部供应商</a-option><a-option v-for="name in suppliers" :key="name">{{name}}</a-option>
        </a-select>
        <a-button type="outline" @click="apply">查询</a-button><a-button type="text" @click="clear">清空</a-button>
      </div>
      <a-button v-if="can('edit')" type="primary" @click="open(null, 'edit')">新建采购单</a-button>
    </div>
    <a-table class="purchase-list-table" row-key="id" :data="filtered" :columns="columns" :pagination="{ pageSize: 10 }">
      <template #id="{record}"><a-button type="text" @click="open(record)">{{record.id}}</a-button></template>
      <template #supplier="{record}">{{record.supplier || '—'}}</template>
      <template #date="{record}">{{record.date || '—'}}</template>
      <template #count="{record}">{{record.lines.length}} 项</template>
      <template #total="{record}">{{can('money') ? money(record.totalAmount) : '—'}}</template>
      <template #actions="{record}"><a-button type="text" @click="open(record)">查看详情</a-button></template>
    </a-table>
  </section>
  <a-modal v-model:visible="visible" modal-class="workbench-modal purchase-order-modal" :width="1120" :footer="false"
    :title="mode === 'counts' ? '登记实收与入库' : mode === 'edit' ? (draft?.id ? '编辑采购单' : '新建采购单') : '采购单详情'">
    <template v-if="draft">
      <a-form v-if="mode === 'edit'" :model="draft" layout="vertical" class="purchase-order-fields">
        <a-form-item label="供应商" required>
          <a-select v-model="draft.supplier" allow-search placeholder="选择供应商">
            <a-option v-if="draft.supplier && !availableSuppliers.includes(draft.supplier)" :value="draft.supplier">{{draft.supplier}}</a-option>
            <a-option v-for="name in availableSuppliers" :key="name">{{name}}</a-option>
          </a-select>
        </a-form-item>
        <a-form-item label="采购日期" required><a-date-picker v-model="draft.date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" placeholder="YYYY-MM-DD"/></a-form-item>
        <a-form-item v-if="canPrice()" label="整单金额（选填）"><a-input-number v-model="draft.totalAmount" :min="0" placeholder="元"/></a-form-item>
        <a-form-item label="备注" class="purchase-order-note"><a-input v-model="draft.note"/></a-form-item>
      </a-form>
      <a-descriptions v-else :column="2" bordered>
        <a-descriptions-item label="采购单号">{{draft.id}}</a-descriptions-item>
        <a-descriptions-item label="供应商">{{draft.supplier || '—'}}</a-descriptions-item>
        <a-descriptions-item label="采购日期">{{draft.date || '—'}}</a-descriptions-item>
        <a-descriptions-item label="整单金额">{{can('money') ? money(draft.totalAmount) : '—'}}</a-descriptions-item>
        <a-descriptions-item label="状态">{{draft.status}}</a-descriptions-item>
        <a-descriptions-item label="备注">{{draft.note || '—'}}</a-descriptions-item>
      </a-descriptions>
      <div class="purchase-order-heading"><strong>采购明细</strong><a-button v-if="mode === 'edit'" type="text" @click="draft.lines.push(emptyLine())">添加物料</a-button></div>
      <div class="purchase-order-scroll">
        <table class="purchase-order-lines">
          <thead><tr><th>类别</th><th>物料名称</th><th>规格</th><th>单位</th><th>采购数量</th><th>采购单价</th><th>行金额</th>
            <th v-if="mode === 'edit'">操作</th>
            <template v-else><th>实际收到</th><th>实际入库</th><template v-if="legacy"><th>原供应商发货</th><th>原仓库实收</th></template></template>
          </tr></thead>
          <tbody><tr v-for="line in draft.lines" :key="line.id">
            <template v-if="mode === 'edit'">
              <td><a-select v-model="line.category" aria-label="类别"><a-option>面料</a-option><a-option>辅料</a-option></a-select></td>
              <td><MaterialNameInput v-model="line.name" :category="line.category" :assets="state.assets" @select="fillMaterial(line, $event)" @create="createMaterial(line)"/></td>
              <td><a-input v-model="line.spec" aria-label="规格"/></td>
              <td><a-select v-model="line.unit" allow-create aria-label="单位"><a-option v-for="unit in units" :key="unit">{{unit}}</a-option></a-select></td>
              <td><a-input-number v-model="line.quantity" :min="0" aria-label="采购数量"/></td>
              <td><a-input-number v-if="canPrice()" v-model="line.unitPrice" :min="0" aria-label="采购单价"/></td>
              <td><a-input-number v-if="canPrice()" v-model="line.amount" :min="0" aria-label="行金额"/></td>
              <td><a-button type="text" status="danger" @click="draft.lines = draft.lines.filter(item => item.id !== line.id)">移除</a-button></td>
            </template>
            <template v-else>
              <td>{{line.category}}</td><td>{{line.name || '—'}}</td><td>{{line.spec || '—'}}</td><td>{{line.unit || '—'}}</td>
              <td>{{line.quantity ?? '—'}}</td><td>{{can('money') ? money(line.unitPrice) : '—'}}</td><td>{{can('money') ? money(line.amount) : '—'}}</td>
              <td><a-input-number v-if="mode === 'counts' && can('received')" v-model="line.received" :min="0" aria-label="实际收到"/><template v-else>{{line.received ?? '—'}}</template></td>
              <td><a-input-number v-if="mode === 'counts' && can('stocked')" v-model="line.stocked" :min="0" aria-label="实际入库"/><template v-else>{{line.stocked ?? '—'}}</template></td>
              <template v-if="legacy"><td>{{line.legacyShipped ?? '—'}}</td><td>{{line.legacyWarehouseReceived ?? '—'}}</td></template>
            </template>
          </tr></tbody>
        </table>
      </div>
      <div class="purchase-order-heading"><strong>附件</strong><label v-if="mode === 'edit'" class="sample-attachment-upload">上传附件<input type="file" multiple :disabled="reading" @change="readAttachments"/></label></div>
      <div v-for="(file, index) in draft.attachments" :key="file.id || index" class="sample-attachment-row">
        <a :href="file.data" :download="file.name">{{file.name}}</a>
        <a-button v-if="mode === 'edit'" type="text" @click="draft.attachments.splice(index, 1)">移除</a-button>
      </div>
      <span v-if="!draft.attachments.length" class="sample-detail-empty">暂无附件</span>
      <div class="sample-modal-actions">
        <template v-if="mode === 'detail'">
          <a-button v-if="can('advance') && nextStatus(draft)" @click="advance">标为{{nextStatus(draft)}}</a-button>
          <a-button v-if="can('received') || can('stocked')" @click="open(draft, 'counts')">登记实收与入库</a-button>
          <a-button v-if="can('edit')" type="primary" @click="open(draft, 'edit')">编辑采购单</a-button>
        </template>
        <template v-else>
          <a-button @click="cancel">取消</a-button>
          <a-button type="primary" :disabled="reading" @click="mode === 'edit' ? save() : saveCounts()">保存</a-button>
        </template>
      </div>
    </template>
  </a-modal>`
};
