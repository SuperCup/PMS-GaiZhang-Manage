<template>
  <el-dialog
    v-model="visible"
    title="选择报价/结算单"
    width="900px"
    destroy-on-close
    @close="handleClose"
  >
    <div class="selector-toolbar">
      <el-radio-group v-model="docTypeFilter" size="small">
        <el-radio-button value="all">全部</el-radio-button>
        <el-radio-button value="quotation">报价单</el-radio-button>
        <el-radio-button value="settlement">结算单</el-radio-button>
      </el-radio-group>
      <el-input
        v-model="searchText"
        placeholder="搜索单据编号/标题"
        style="width: 240px"
        clearable
        :prefix-icon="Search"
      />
    </div>

    <el-table
      ref="tableRef"
      :data="filteredDocs"
      border
      size="small"
      max-height="400"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="45" :selectable="isSelectable" />
      <el-table-column prop="docNo" label="单据编号" width="130">
        <template #default="{ row }">
          <span class="doc-link">{{ row.docNo }}</span>
        </template>
      </el-table-column>
      <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
      <el-table-column prop="docType" label="类型" width="80">
        <template #default="{ row }">
          {{ row.docType === 'quotation' ? '报价' : '结算' }}
        </template>
      </el-table-column>
      <el-table-column prop="preliminaryReviewStatus" label="初审状态" width="90">
        <template #default="{ row }">
          <el-tag
            :type="row.preliminaryReviewStatus === '已初审' ? 'success' : 'warning'"
            size="small"
          >
            {{ row.preliminaryReviewStatus }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="系统金额" width="120" align="right">
        <template #default="{ row }">
          {{ formatAmount(row.totalAmount) }}
        </template>
      </el-table-column>
      <el-table-column label="已盖章" width="100" align="right">
        <template #default="{ row }">
          {{ formatAmount(row.sealedAmount) }}
        </template>
      </el-table-column>
      <el-table-column label="可盖章" width="100" align="right">
        <template #default="{ row }">
          <span :class="{ 'warning-text': getAvailable(row) <= 0 }">
            {{ formatAmount(getAvailable(row)) }}
          </span>
        </template>
      </el-table-column>
    </el-table>

    <div v-if="hasUnreviewed" class="unreviewed-tip">
      <el-icon><WarningFilled /></el-icon>
      未初审的单据不可选择。如需盖章，请等待初审完成。
    </div>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :disabled="selectedDocs.length === 0" @click="handleConfirm">
        确定（已选 {{ selectedDocs.length }} 条）
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Search, WarningFilled } from '@element-plus/icons-vue'
import type { FinanceDocument } from '@/types'
import { useFinanceStore } from '@/stores'
import { formatAmount, getAvailableAmount } from '@/utils/format'

const props = defineProps<{
  modelValue: boolean
  projectNos?: string[]
  excludeIds?: string[]
}>()

const emit = defineEmits<{
  'update:modelValue': [value: boolean]
  confirm: [docs: FinanceDocument[]]
}>()

const financeStore = useFinanceStore()
const visible = computed({
  get: () => props.modelValue,
  set: (v) => emit('update:modelValue', v),
})

const docTypeFilter = ref<'all' | 'quotation' | 'settlement'>('all')
const searchText = ref('')
const selectedDocs = ref<FinanceDocument[]>([])

const allDocs = computed(() => {
  const docs = financeStore.getSelectableDocuments(props.projectNos)
  if (props.excludeIds?.length) {
    return docs.filter((d) => !props.excludeIds!.includes(d.id))
  }
  return docs
})

const filteredDocs = computed(() => {
  let docs = allDocs.value
  if (docTypeFilter.value !== 'all') {
    docs = docs.filter((d) => d.docType === docTypeFilter.value)
  }
  if (searchText.value) {
    const kw = searchText.value.toLowerCase()
    docs = docs.filter(
      (d) =>
        d.docNo.toLowerCase().includes(kw) ||
        d.title.toLowerCase().includes(kw)
    )
  }
  return docs
})

const hasUnreviewed = computed(() => {
  const all = [...financeStore.quotations, ...financeStore.settlements]
  return all.some((d) => d.preliminaryReviewStatus === '未初审')
})

function getAvailable(doc: FinanceDocument) {
  return getAvailableAmount(doc.totalAmount, doc.sealedAmount)
}

function isSelectable(row: FinanceDocument) {
  return (
    row.preliminaryReviewStatus === '已初审' &&
    getAvailable(row) > 0
  )
}

function handleSelectionChange(rows: FinanceDocument[]) {
  selectedDocs.value = rows
}

function handleConfirm() {
  emit('confirm', selectedDocs.value)
  visible.value = false
}

function handleClose() {
  selectedDocs.value = []
  searchText.value = ''
  docTypeFilter.value = 'all'
}

watch(visible, (v) => {
  if (!v) handleClose()
})
</script>

<style scoped>
.selector-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.unreviewed-tip {
  margin-top: 12px;
  padding: 8px 12px;
  background: #fff7e6;
  border: 1px solid #ffd591;
  border-radius: 4px;
  color: #d46b08;
  font-size: 13px;
  display: flex;
  align-items: center;
  gap: 6px;
}
</style>
