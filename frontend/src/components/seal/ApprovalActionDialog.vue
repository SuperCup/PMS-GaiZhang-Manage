<template>
  <el-dialog
    v-model="visible"
    :title="action === 'approve' ? '通过审批' : '驳回申请'"
    width="480px"
    destroy-on-close
  >
    <el-alert
      :type="action === 'approve' ? 'success' : 'warning'"
      :closable="false"
      show-icon
      style="margin-bottom: 16px"
    >
      {{ action === 'approve' ? '确认通过该盖章申请？' : '确认驳回该盖章申请？驳回后将释放已锁定的盖章金额。' }}
    </el-alert>
    <el-form label-width="80px">
      <el-form-item label="审批备注">
        <el-input
          v-model="remark"
          type="textarea"
          :rows="3"
          :placeholder="action === 'approve' ? '可选，填写审批意见' : '建议填写驳回原因'"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button
        :type="action === 'approve' ? 'success' : 'danger'"
        :loading="loading"
        @click="handleConfirm"
      >
        确认{{ action === 'approve' ? '通过' : '驳回' }}
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'

const props = defineProps<{
  modelValue: boolean
  action: 'approve' | 'reject'
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: [remark: string]
}>()

const remark = ref('')
const loading = ref(false)

const visible = computed({
  get: () => props.modelValue,
  set: (v) => {
    emit('update:modelValue', v)
    if (!v) remark.value = ''
  },
})

function handleConfirm() {
  emit('confirm', remark.value)
  visible.value = false
}
</script>
