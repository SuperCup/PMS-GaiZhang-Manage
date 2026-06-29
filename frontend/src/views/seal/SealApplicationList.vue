<template>
  <MainLayout>
    <div class="page-container">
      <div class="page-header">
        <h2 class="page-title">
          盖章申请
          <el-tag v-if="isFinanceMode" type="info" size="small" style="margin-left: 8px">
            财务视角
          </el-tag>
          <el-tag v-else type="success" size="small" style="margin-left: 8px">业务视角</el-tag>
        </h2>
        <div class="header-actions">
          <el-button :icon="Refresh" @click="handleRefresh">刷新</el-button>
          <el-button
            v-if="!isFinanceMode"
            type="primary"
            :icon="Plus"
            @click="$router.push('/seal/create')"
          >
            新建申请
          </el-button>
        </div>
      </div>

      <div class="filter-card">
        <el-form :model="query" label-width="90px" size="default">
          <el-row :gutter="16">
            <el-col :span="6">
              <el-form-item label="审批编号">
                <el-input v-model="query.approvalNo" clearable placeholder="审批编号" />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="项目编号">
                <el-input v-model="query.projectNo" clearable placeholder="项目编号" />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="背景描述">
                <el-input v-model="query.documentBackground" clearable placeholder="背景描述" />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="申请人">
                <el-input v-model="query.applicant" clearable placeholder="申请人" />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="状态">
                <el-select v-model="query.status" clearable placeholder="全部" style="width: 100%">
                  <el-option label="草稿" value="草稿" />
                  <el-option label="审批中" value="审批中" />
                  <el-option label="已驳回" value="已驳回" />
                  <el-option label="已通过" value="已通过" />
                  <el-option label="已盖章" value="已盖章" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="申请类型">
                <el-select v-model="query.applicationType" clearable placeholder="全部" style="width: 100%">
                  <el-option label="报价" value="报价" />
                  <el-option label="结算" value="结算" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="提交时间">
                <el-date-picker
                  v-model="dateRange"
                  type="daterange"
                  range-separator="至"
                  start-placeholder="开始"
                  end-placeholder="结束"
                  value-format="YYYY-MM-DD"
                  style="width: 100%"
                />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label=" ">
                <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
                <el-button @click="handleReset">重置</el-button>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>

      <div class="table-card">
        <el-table :data="tableData" border stripe v-loading="loading">
          <el-table-column prop="approvalNo" label="审批编号" width="140" fixed="left">
            <template #default="{ row }">
              <router-link :to="`/seal/detail/${row.id}`" class="doc-link">
                {{ row.approvalNo }}
              </router-link>
            </template>
          </el-table-column>
          <el-table-column label="背景描述" min-width="160">
            <template #default="{ row }">
              <TruncateText :text="row.documentBackground" :max-len="20" />
            </template>
          </el-table-column>
          <el-table-column label="申请类型" width="90">
            <template #default="{ row }">
              {{ row.applicationType || row.fileType }}
            </template>
          </el-table-column>
          <el-table-column label="报价/结算单编号" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">
              {{ formatDocNos(row) }}
            </template>
          </el-table-column>
          <el-table-column label="盖章金额" width="120" align="right">
            <template #default="{ row }">{{ formatAmount(row.amount) }}</template>
          </el-table-column>
          <el-table-column prop="applicant" label="申请人" width="90" />
          <el-table-column v-if="!isFinanceMode" label="反馈" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.feedback || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="submitTime" label="提交时间" width="150" />
          <el-table-column prop="status" label="状态" width="90">
            <template #default="{ row }">
              <span :class="getStatusClass(row.status)">{{ row.status }}</span>
            </template>
          </el-table-column>
          <el-table-column v-if="isFinanceMode" label="AI建议" width="120">
            <template #default="{ row }">
              <el-tag
                v-if="row.aiSuggestion"
                :type="aiTagType(row.aiSuggestion.riskLevel)"
                size="small"
              >
                {{ row.aiSuggestion.recommendation }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" :width="isFinanceMode ? 200 : 160" fixed="right">
            <template #default="{ row }">
              <router-link :to="detailLink(row.id)" class="doc-link">详情</router-link>
              <template
                v-if="!isFinanceMode && row.status === '审批中' && row.applicant === userStore.userName"
              >
                <el-divider direction="vertical" />
                <el-button link type="warning" size="small" @click="handleWithdraw(row.id)">
                  撤回
                </el-button>
              </template>
              <template
                v-if="!isFinanceMode && row.status === '草稿' && row.applicant === userStore.userName"
              >
                <el-divider direction="vertical" />
                <router-link :to="editLink(row.id)" class="doc-link">编辑</router-link>
              </template>
              <template v-if="isFinanceMode && row.status === '审批中'">
                <el-divider direction="vertical" />
                <el-button link type="success" size="small" @click="openApproval(row.id, 'approve')">
                  通过
                </el-button>
                <el-button link type="danger" size="small" @click="openApproval(row.id, 'reject')">
                  驳回
                </el-button>
              </template>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <ApprovalActionDialog
        v-model="approvalDialogVisible"
        :action="approvalAction"
        @confirm="handleApprovalConfirm"
      />
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, computed, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { Refresh, Plus, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import MainLayout from '@/components/layout/MainLayout.vue'
import TruncateText from '@/components/common/TruncateText.vue'
import ApprovalActionDialog from '@/components/seal/ApprovalActionDialog.vue'
import { useSealStore } from '@/stores'
import { useUserStore } from '@/stores/user'
import type { AiRiskLevel, SealApplication, SealApplicationQuery } from '@/types'
import { formatAmount } from '@/utils/format'
import { joinWithPause } from '@/utils/text'

const sealStore = useSealStore()
const userStore = useUserStore()
const route = useRoute()
const loading = ref(false)
const dateRange = ref<string[]>([])
const approvalDialogVisible = ref(false)
const approvalAction = ref<'approve' | 'reject'>('approve')
const currentApprovalId = ref('')

const isFinanceMode = computed(() => route.name === 'SealFinanceList')

watchEffect(() => {
  userStore.setRole(isFinanceMode.value ? 'finance' : 'applicant')
})

const query = ref<SealApplicationQuery>({
  approvalNo: '',
  projectNo: '',
  documentBackground: '',
  applicant: '',
  status: '',
  applicationType: '',
})

const tableData = computed(() => {
  const q = { ...query.value }
  if (dateRange.value?.length === 2) {
    q.submitTimeFrom = dateRange.value[0]
    q.submitTimeTo = dateRange.value[1]
  }
  return sealStore.filterApplications(q)
})

function formatDocNos(row: SealApplication) {
  return joinWithPause(row.linkedDocuments.map((d) => d.docNo))
}

function detailLink(id: string) {
  return isFinanceMode.value ? `/seal/detail/${id}?mode=finance` : `/seal/detail/${id}?mode=applicant`
}

function editLink(id: string) {
  return `/seal/edit/${id}`
}

function getStatusClass(status: string) {
  const map: Record<string, string> = {
    草稿: 'status-tag status-draft',
    审批中: 'status-tag status-pending',
    已通过: 'status-tag status-approved',
    已驳回: 'status-tag status-rejected',
    已盖章: 'status-tag status-sealed',
  }
  return map[status] || 'status-tag'
}

function aiTagType(level: AiRiskLevel) {
  const map = { pass: 'success', warning: 'warning', block: 'danger' } as const
  return map[level]
}

function handleSearch() {
  loading.value = true
  setTimeout(() => { loading.value = false }, 200)
}

function handleReset() {
  query.value = {
    approvalNo: '',
    projectNo: '',
    documentBackground: '',
    applicant: '',
    status: '',
    applicationType: '',
  }
  dateRange.value = []
}

function handleRefresh() {
  handleSearch()
}

async function handleWithdraw(id: string) {
  await ElMessageBox.confirm(
    '撤回后可编辑并重新提交。已锁定的盖章金额将释放，是否继续？',
    '撤回申请',
    { type: 'warning' }
  )
  if (sealStore.withdrawApplication(id, userStore.userName)) {
    ElMessage.success('已撤回，可编辑后重新提交')
  } else {
    ElMessage.error('撤回失败')
  }
}

function openApproval(id: string, action: 'approve' | 'reject') {
  currentApprovalId.value = id
  approvalAction.value = action
  approvalDialogVisible.value = true
}

function handleApprovalConfirm(remark: string) {
  const id = currentApprovalId.value
  const operator = userStore.financeUserName
  if (approvalAction.value === 'approve') {
    if (sealStore.approveApplication(id, operator, remark)) {
      ElMessage.success('已通过')
    }
  } else {
    if (sealStore.rejectApplication(id, operator, remark)) {
      ElMessage.success('已驳回')
    }
  }
}
</script>

<style scoped>
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.header-actions {
  display: flex;
  gap: 8px;
}
</style>
