import {ref, computed, watch, nextTick} from 'vue';
import {quantityValue, resizeMatrix, matrixTotal, activeAssets, selectionDraft, applySelection} from './model.mjs';
import {parseQuoteSizes} from './sizes.mjs';

export const ActionGroup = {
  props: {loading:Boolean, disabled:Boolean, primary:{type:String,default:'保存'}, secondary:{type:Array,default:()=>[]}},
  emits:['primary','secondary'],
  template:`<div class="ref-actions"><button v-for="a in secondary" :key="a.id" type="button" :class="['ref-button',a.danger?'is-danger':'']" :disabled="disabled||loading||a.disabled" @click="$emit('secondary',a.id)">{{a.label}}</button><button type="button" class="ref-button is-primary" :aria-busy="loading" :disabled="disabled||loading" @click="$emit('primary')">{{loading?'保存中…':primary}}</button></div>`
};
export const FilterBar = {
  props:{modelValue:{type:Object,required:true},statuses:{type:Array,default:()=>[]},disabled:Boolean},
  emits:['update:modelValue','apply','clear'],
  setup(props,{emit}) {
    const draft=ref({...props.modelValue});
    watch(()=>props.modelValue,v=>draft.value={...v},{deep:true});
    const apply=()=>{const value={...draft.value,search:(draft.value.search||'').trim()};emit('update:modelValue',value);emit('apply',value);};
    const clear=()=>{draft.value={search:'',status:''};apply();emit('clear');};return {draft,apply,clear};
  },
  template:`<form class="ref-filter" @submit.prevent="apply"><label>搜索<input v-model="draft.search" :disabled="disabled" placeholder="名称或编号"></label><label>状态<select aria-label="状态" v-model="draft.status" :disabled="disabled"><option value="">全部状态</option><option v-for="s in statuses" :key="s">{{s}}</option></select></label><button class="ref-button" :disabled="disabled">查询</button><button type="button" class="ref-button is-quiet" :disabled="disabled" @click="clear">清空筛选</button></form>`
};
export const ImageCard = {
  props:{title:String,code:String,src:String,meta:String,amount:String,selected:Boolean,disabled:Boolean,fit:{type:String,default:'contain'}},
  emits:['select'],
  setup(props){const failed=ref(false);watch(()=>props.src,()=>failed.value=false);return {failed};},
  template:`<button type="button" :class="['ref-image-card',{'is-selected':selected}]" :disabled="disabled" :aria-pressed="selected" @click="$emit('select')"><span class="ref-image-frame"><img v-if="src&&!failed" :src="src" alt="" :style="{objectFit:fit}" @error="failed=true"><span v-else class="ref-no-image">暂无图片</span><span v-if="selected" class="ref-selected-mark">已选</span></span><span class="ref-card-copy"><small>{{code}}</small><strong :title="title">{{title}}</strong><span class="ref-card-bottom"><span :title="meta">{{meta}}</span><b>{{amount}}</b></span></span></button>`
};
export const QuantityMatrix = {
  props:{modelValue:{type:Object,required:true},disabled:Boolean},emits:['update:modelValue'],
  setup(props,{emit}) {
    const range=ref(props.modelValue.sizes.join(','));const error=ref('');
    const update=fn=>{const next=JSON.parse(JSON.stringify(props.modelValue));fn(next);emit('update:modelValue',next);};
    const applySizes=()=>{const sizes=parseQuoteSizes(range.value);if(!sizes?.length){error.value='填写有效尺码，例如 XS-XL 或 S,M,L';return;}error.value='';emit('update:modelValue',resizeMatrix(props.modelValue,sizes));};
    const change=(id,size,event)=>{try{const value=quantityValue(event.target.value);error.value='';update(m=>m.colors.find(c=>c.id===id).values[size]=value);}catch(e){error.value=e.message;event.target.value=props.modelValue.colors.find(c=>c.id===id).values[size]??'';}};
    const rename=(id,event)=>update(m=>m.colors.find(c=>c.id===id).name=event.target.value);
    const addColor=()=>update(m=>m.colors.push({id:globalThis.crypto.randomUUID(),name:'新颜色',values:Object.fromEntries(m.sizes.map(s=>[s,null]))}));
    return {range,error,applySizes,change,rename,addColor,total:computed(()=>matrixTotal(props.modelValue))};
  },
  template:`<div class="ref-matrix"><div class="ref-inline"><label>尺码范围<input v-model="range" :disabled="disabled" @keydown.enter.prevent="applySizes"></label><button type="button" class="ref-button" :disabled="disabled" @click="applySizes">应用尺码</button><button type="button" class="ref-button" :disabled="disabled" @click="addColor">添加颜色</button></div><p class="ref-error" role="alert" v-if="error">{{error}}</p><div class="ref-table-scroll"><table><thead><tr><th scope="col">颜色</th><th v-for="s in modelValue.sizes" :key="s" scope="col">{{s}}</th></tr></thead><tbody><tr v-for="c in modelValue.colors" :key="c.id"><th scope="row"><input :value="c.name" :aria-label="'颜色名称 '+c.id" :disabled="disabled" @change="rename(c.id,$event)"></th><td v-for="s in modelValue.sizes" :key="s"><input :value="c.values[s]??''" inputmode="numeric" :aria-label="c.name+' '+s+'数量'" :disabled="disabled" @change="change(c.id,s,$event)"></td></tr></tbody></table></div><p class="ref-total">总件数 <strong>{{total}}</strong><small>空白为未录入，0 为明确零件；缩减尺码会移除对应格。</small></p></div>`
};
export const BaseDialog = {
  props:{open:Boolean,title:String},emits:['close'],
  setup(props,{emit}){const el=ref(null);let opener;
    watch(()=>props.open,async open=>{await nextTick();if(open&&!el.value.open){opener=document.activeElement;el.value.showModal();}else if(!open&&el.value.open){el.value.close();opener?.focus();}},{immediate:true});
    return {el,backdrop:event=>{if(event.target===el.value)emit('close');}};
  },
  template:`<dialog ref="el" class="ref-dialog" aria-modal="true" :aria-label="title" @cancel.prevent="$emit('close')" @click="backdrop"><header><h3>{{title}}</h3><button type="button" class="ref-button is-quiet" aria-label="关闭弹窗" @click="$emit('close')">关闭</button></header><div class="ref-dialog-body"><slot/></div><footer><slot name="footer"/></footer></dialog>`
};
export const AssetPicker = {
  components:{BaseDialog},
  props:{modelValue:{type:String,default:''},assets:{type:Array,default:()=>[]},category:String,allowCreate:Boolean,disabled:Boolean},
  emits:['update:modelValue','select','create'],
  setup(props,{emit}){const open=ref(false);const query=ref('');const name=ref('');const error=ref('');
    const results=computed(()=>activeAssets(props.assets,props.category,query.value));
    const select=a=>{emit('update:modelValue',a.name);emit('select',JSON.parse(JSON.stringify(a)));open.value=false;};
    const create=()=>{if(!props.allowCreate||props.disabled)return;if(!name.value.trim()){error.value='请填写资料名称';return;}emit('create',{name:name.value.trim(),category:props.category});name.value='';error.value='';open.value=false;};
    return {open,query,name,error,results,select,create};},
  template:`<div class="ref-asset"><label>资料名称<input :value="modelValue" :disabled="disabled" placeholder="可直接输入，或检索已建档资料" @input="$emit('update:modelValue',$event.target.value)"></label><button type="button" class="ref-button" :disabled="disabled" @click="open=true;query=modelValue;error=''">检索资料</button><BaseDialog :open="open" title="选择资料" @close="open=false"><label>搜索名称或编码<input v-model="query"></label><ul class="ref-asset-results"><li v-for="a in results" :key="a.id"><button type="button" class="ref-button" :disabled="disabled" @click="select(a)"><strong>{{a.name}}</strong><small>{{a.code}} · {{a.category}}</small></button></li></ul><p v-if="!results.length" class="ref-muted">没有匹配资料</p><div v-if="allowCreate" class="ref-create"><label>新增资料名称<input v-model="name" :disabled="disabled"></label><button type="button" class="ref-button" :disabled="disabled" @click="create">新增并回填</button><p role="alert" class="ref-error" v-if="error">{{error}}</p></div><p v-else class="ref-muted">当前无资料新增权限</p><template #footer><button type="button" class="ref-button" @click="open=false">取消</button></template></BaseDialog></div>`
};
export const TagPicker = {
  components:{BaseDialog},props:{modelValue:{type:Array,default:()=>[]},options:{type:Array,default:()=>[]},disabled:Boolean},emits:['update:modelValue'],
  setup(props,{emit}){const open=ref(false),draft=ref([]),query=ref('');const start=()=>{draft.value=selectionDraft(props.modelValue);query.value='';open.value=true;};const confirm=()=>{emit('update:modelValue',applySelection(draft.value,props.options));open.value=false;};const selected=computed(()=>props.options.filter(o=>props.modelValue.includes(o.id)).map(o=>o.label).join('、'));const visible=computed(()=>props.options.filter(o=>o.label.toLowerCase().includes(query.value.trim().toLowerCase())));return {open,draft,query,start,confirm,selected,visible};},
  template:`<div><button type="button" class="ref-button" :disabled="disabled" @click="start">选择标签（{{modelValue.length}}）</button><p class="ref-muted">{{selected||'尚未选择'}}</p><BaseDialog :open="open" title="选择标签" @close="open=false"><label>搜索标签<input v-model="query"></label><div class="ref-tag-options"><label v-for="o in visible" :key="o.id"><input type="checkbox" :value="o.id" v-model="draft" :disabled="disabled">{{o.label}}</label><p v-if="!visible.length" class="ref-muted">没有匹配标签</p></div><template #footer><button type="button" class="ref-button" @click="draft=[]">清空已选</button><button type="button" class="ref-button" @click="open=false">取消</button><button type="button" class="ref-button is-primary" :disabled="disabled" @click="confirm">确定（{{draft.length}}）</button></template></BaseDialog></div>`
};
export const UnsavedGuard = {
  components:{BaseDialog},props:{dirty:Boolean},
  setup(props,{expose}){const open=ref(false);let resolve;const confirmLeave=()=>{if(!props.dirty)return Promise.resolve(true);if(resolve)return Promise.resolve(false);open.value=true;return new Promise(r=>resolve=r);};const finish=value=>{open.value=false;const done=resolve;resolve=null;done?.(value);};expose({confirmLeave});return {open,finish};},
  template:`<BaseDialog :open="open" title="尚有未保存内容" @close="finish(false)"><p>离开会放弃本次未保存的修改。</p><template #footer><button type="button" class="ref-button" @click="finish(false)">继续编辑</button><button type="button" class="ref-button is-danger" @click="finish(true)">放弃并离开</button></template></BaseDialog>`
};
