<template>
  <el-dialog v-model="visible" title="选择代办人" width="560px" destroy-on-close>
    <el-input
      v-model="keyword"
      placeholder="搜索姓名、部门、职位"
      clearable
      :prefix-icon="Search"
      style="margin-bottom: 12px"
    />
    <el-table
      :data="filteredContacts"
      border
      size="small"
      max-height="360"
      highlight-current-row
      @current-change="handleSelect"
    >
      <el-table-column prop="name" label="姓名" width="90" />
      <el-table-column prop="department" label="部门" width="100" />
      <el-table-column prop="title" label="职位" width="110" />
      <el-table-column prop="phone" label="电话" />
    </el-table>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :disabled="!selected" @click="handleConfirm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { useContactStore } from '@/stores/contact'
import type { Contact } from '@/types'

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: [contact: Contact]
}>()

const contactStore = useContactStore()
const keyword = ref('')
const selected = ref<Contact | null>(null)

const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const filteredContacts = computed(() => contactStore.searchContacts(keyword.value))

function handleSelect(row: Contact | undefined) {
  selected.value = row || null
}

function handleConfirm() {
  if (selected.value) {
    emit('confirm', selected.value)
    visible.value = false
    selected.value = null
    keyword.value = ''
  }
}
</script>
