import { computed } from 'vue';
import { IconPlus } from '@arco-design/web-vue/es/icon';

export default {
  components: { IconPlus },
  props: { modelValue: String, category: String, assets: Array, disabled: Boolean },
  emits: ['update:modelValue', 'select', 'create'],
  setup(props, { emit }) {
    const matches = computed(() => {
      const key = (props.modelValue || '').trim().toLowerCase();
      return key ? (props.assets || []).filter(asset => asset.active !== false
        && asset.category === props.category && asset.name.toLowerCase().includes(key)) : [];
    });
    const names = computed(() => [...new Set(matches.value.map(asset => asset.name))]);
    const select = name => {
      const asset = matches.value.find(item => item.name === name);
      if (asset) emit('select', asset);
    };
    return { names, select };
  },
  template: `
    <div class="quote-material-field">
      <a-auto-complete :model-value="modelValue" :data="names" :disabled="disabled"
        placeholder="输入名称搜索物料" :aria-label="category + '名称'" allow-clear
        @update:model-value="$emit('update:modelValue', $event)" @select="select"/>
      <span class="quote-material-actions">
        <button type="button" class="quote-material-action" :disabled="disabled"
          :aria-label="'快速新增' + category + '资料'" title="快速新增并加入资料库" @click="$emit('create')"><icon-plus/></button>
      </span>
    </div>`
};
