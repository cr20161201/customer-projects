import { ref } from 'vue';
import { IconSwap } from '@arco-design/web-vue/es/icon';

export default {
  components: { IconSwap },
  props: {
    employee: { type: String, default: '' },
    activeRole: { type: String, required: true },
    employeeId: String,
    employees: { type: Array, default: () => [] }
  },
  emits: ['change-employee'],
  setup(props, { emit }) {
    const visible = ref(false);
    return { props, emit, visible };
  },
  template: `
    <div class="demo-account-panel">
      <span class="demo-account-avatar" aria-hidden="true">{{ (props.employee || props.activeRole).slice(0, 1) }}</span>
      <span class="demo-account-copy">
        <strong>{{ props.employee || '当前用户' }}</strong>
        <small>{{ props.activeRole }}</small>
      </span>
      <button class="demo-account-switch" type="button" title="切换演示身份" aria-label="切换演示身份" @click="visible = true">
        <icon-swap aria-hidden="true" />
      </button>
      <a-modal v-model:visible="visible" modal-class="demo-role-modal workbench-modal" title="演示身份" :footer="false" width="360px">
        <div class="demo-role-heading"><icon-swap aria-hidden="true"/><span>选择演示员工</span></div>
        <a-select :model-value="props.employeeId" :options="props.employees.map(employee => ({ label: employee.name + ' · ' + employee.roles.join(' / '), value: employee.id }))" aria-label="演示员工" @change="emit('change-employee', $event)" />
        <div class="demo-role-modal-actions"><a-button type="primary" @click="visible = false">完成</a-button></div>
      </a-modal>
    </div>
  `
};
