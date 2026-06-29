<template>
  <MainLayout>
    <div class="page-container" v-if="application">
      <div class="page-header">
        <h2 class="page-title">盖章申请详情</h2>
        <div class="header-actions">
          <template v-if="!isFinanceMode && application.status === '审批中' && application.applicant === userStore.userName">
            <el-button type="warning" @click="handleWithdraw">撤回并编辑</el-button>
          </template>
          <template v-if="!isFinanceMode && application.status === '草稿'">
            <el-button type="primary" @click="$router.push(`/seal/edit/${application.id}`)">
              编辑并重新提交
            </el-button>
          </template>
          <template v-if="isFinanceMode && application.status === '审批中'">
            <el-button type="success" @click="openApproval('approve')">通过</el-button>
            <el-button type="danger" @click="openApproval('reject')">驳回</el-button>
          </template>
          <el-button @click="$router.back()">返回</el-button>
        </div>
      </div>

      <div class="detail-card">
        <div class="status-banner" :class="statusClass">
          <span class="status-text">{{ application.status }}</span>
        </div>

        <!-- 财务视角：AI 审批建议 -->
        <AiApprovalPanel v-if="isFinanceMode && application.aiSuggestion" :suggestion="application.aiSuggestion" />

        <el-descriptions :column="2" border>
          <el-descriptions-item label="审批编号">{{ application.approvalNo }}</el-descriptions-item>
          <el-descriptions-item label="提交时间">{{ application.submitTime }}</el-descriptions-item>
          <el-descriptions-item label="所在部门">{{ application.department }}</el-descriptions-item>
          <el-descriptions-item label="申请人">{{ application.applicant }}</el-descriptions-item>
          <el-descriptions-item label="代办人">
            {{ application.agent ? `${application.agent.name}（${application.agent.department}）` : '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="申请类型">
            {{ application.applicationType || application.fileType }}
          </el-descriptions-item>
          <el-descriptions-item label="文件背景" :span="2">
            {{ application.documentBackground }}
          </el-descriptions-item>
          <el-descriptions-item label="文件名称" :span="2">
            {{ application.documentName }}
          </el-descriptions-item>
          <el-descriptions-item label="项目编号">
            {{ formatProjectNos(application) }}
          </el-descriptions-item>
          <el-descriptions-item label="项目名称">{{ application.projectName }}</el-descriptions-item>
          <el-descriptions-item label="报价/结算单编号" :span="2">
            {{ formatDocNos(application) }}
          </el-descriptions-item>
          <el-descriptions-item label="我方单位名称" :span="2">
            {{ application.ourEntityName }}
          </el-descriptions-item>
          <el-descriptions-item label="印章类型">{{ application.sealType }}</el-descriptions-item>
          <el-descriptions-item label="文件份数">{{ application.copies }}</el-descriptions-item>
          <el-descriptions-item label="用章需求" :span="2">{{ application.sealRequirement }}</el-descriptions-item>
          <el-descriptions-item label="用章特殊要求" :span="2">
            {{ application.specialSealRequirement }}
          </el-descriptions-item>
          <el-descriptions-item label="代办事宜" :span="2">{{ application.delegatedTasks }}</el-descriptions-item>
          <el-descriptions-item v-if="application.feedback" label="反馈内容" :span="2">
            {{ application.feedback }}
          </el-descriptions-item>
        </el-descriptions>

        <h3 class="section-title">关联单据</h3>
        <el-table :data="application.linkedDocuments" border size="small">
          <el-table-column prop="docNo" label="单据编号" width="130" />
          <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
          <el-table-column label="类型" width="70">
            <template #default="{ row }">
              {{ row.docType === 'quotation' ? '报价' : '结算' }}
            </template>
          </el-table-column>
          <el-table-column label="系统金额" width="120" align="right">
            <template #default="{ row }">{{ formatAmount(row.totalAmount) }}</template>
          </el-table-column>
          <el-table-column label="本次盖章" width="120" align="right">
            <template #default="{ row }">
              <strong>{{ formatAmount(row.sealAmount) }}</strong>
            </template>
          </el-table-column>
        </el-table>

        <div class="amount-summary">
          <span>合计盖章金额：</span>
          <strong class="amount-value">{{ formatAmount(application.amount) }} 元</strong>
          <span class="amount-chinese">（{{ amountToChinese(application.amount) }}）</span>
        </div>

        <el-alert
          v-if="application.amountMismatchReason"
          type="warning"
          :closable="false"
          show-icon
          style="margin-top: 16px"
        >
          <template #title>金额不一致原因</template>
          {{ application.amountMismatchReason }}
        </el-alert>

        <h3 class="section-title">审批流程</h3>
        <el-steps :active="activeStep" finish-status="success" align-center>
          <el-step title="提交申请" :description="application.submitTime" />
          <el-step title="财务复核" :description="application.reviewer || '待处理'" />
          <el-step title="财务盖章" :description="application.sealer || '待处理'" />
        </el-steps>

        <h3 v-if="application.approvalRecords?.length" class="section-title">审批记录</h3>
        <el-timeline v-if="application.approvalRecords?.length">
          <el-timeline-item
            v-for="record in application.approvalRecords"
            :key="record.id"
            :timestamp="record.time"
            placement="top"
          >
            <strong>{{ record.operator }}</strong>
            <el-tag size="small" style="margin-left: 8px">{{ record.action }}</el-tag>
            <div v-if="record.remark" class="record-remark">备注：{{ record.remark }}</div>
          </el-timeline-item>
        </el-timeline>

        <div v-if="application.attachments?.length" class="attachments">
          <h3 class="section-title">附件</h3>
          <div v-for="file in application.attachments" :key="file" class="attachment-item">
            <el-icon><Document /></el-icon>
            {{ file }}
          </div>
        </div>
      </div>

      <ApprovalActionDialog
        v-model="approvalDialogVisible"
        :action="approvalAction"
        @confirm="handleApprovalConfirm"
      />
    </div>
    <div v-else class="page-container">
      <el-empty description="申请不存在" />
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, computed, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Document } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import MainLayout from '@/components/layout/MainLayout.vue'
import AiApprovalPanel from '@/components/seal/AiApprovalPanel.vue'
import ApprovalActionDialog from '@/components/seal/ApprovalActionDialog.vue'
import { useSealStore } from '@/stores'
import { useUserStore } from '@/stores/user'
import { amountToChinese, formatAmount } from '@/utils/format'
import { joinWithPause } from '@/utils/text'
import type { SealApplication } from '@/types'

const route = useRoute()
const router = useRouter()
const sealStore = useSealStore()
const userStore = useUserStore()

const isFinanceMode = computed(() => route.query.mode === 'finance')

watchEffect(() => {
  userStore.setRole(isFinanceMode.value ? 'finance' : 'applicant')
})

const approvalDialogVisible = ref(false)
const approvalAction = ref<'approve' | 'reject'>('approve')

const application = computed(() =>
  sealStore.getApplicationById(route.params.id as string)
)

const statusClass = computed(() => {
  const map: Record<string, string> = {
    草稿: 'banner-draft',
    审批中: 'banner-pending',
    已通过: 'banner-approved',
    已驳回: 'banner-rejected',
    已盖章: 'banner-sealed',
  }
  return map[application.value?.status || ''] || ''
})

const activeStep = computed(() => {
  const status = application.value?.status
  if (status === '已盖章') return 3
  if (status === '已通过') return 2
  if (status === '审批中') return 1
  return 0
})

function formatProjectNos(app: SealApplication) {
  const nos = app.projectNos?.length ? app.projectNos : [app.projectNo]
  return joinWithPause(nos)
}

function formatDocNos(app: SealApplication) {
  return joinWithPause(app.linkedDocuments.map((d) => d.docNo))
}

async function handleWithdraw() {
  if (!application.value) return
  await ElMessageBox.confirm(
    '撤回后可编辑补充资料并重新提交。是否继续？',
    '撤回申请',
    { type: 'warning' }
  )
  if (sealStore.withdrawApplication(application.value.id, userStore.userName)) {
    ElMessage.success('已撤回，请编辑后重新提交')
    router.push(`/seal/edit/${application.value.id}`)
  }
}

function openApproval(action: 'approve' | 'reject') {
  approvalAction.value = action
  approvalDialogVisible.value = true
}

function handleApprovalConfirm(remark: string) {
  if (!application.value) return
  const operator = userStore.financeUserName
  if (approvalAction.value === 'approve') {
    sealStore.approveApplication(application.value.id, operator, remark)
    ElMessage.success('已通过')
  } else {
    sealStore.rejectApplication(application.value.id, operator, remark)
    ElMessage.success('已驳回')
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

.detail-card {
  background: #fff;
  padding: 24px 32px;
  border-radius: 4px;
  border: 1px solid #e8e8e8;
}

.status-banner {
  padding: 12px 20px;
  border-radius: 4px;
  margin-bottom: 20px;
  text-align: center;
}

.banner-pending { background: #e6f7ff; }
.banner-approved { background: #f6ffed; }
.banner-rejected { background: #fff2f0; }
.banner-sealed { background: #f9f0ff; }
.banner-draft { background: #f0f0f0; }

.status-text { font-size: 16px; font-weight: 600; }

.section-title {
  font-size: 15px;
  font-weight: 600;
  margin: 24px 0 12px;
  color: #333;
}

.amount-summary {
  margin-top: 16px;
  padding: 12px 16px;
  background: #fafafa;
  border-radius: 4px;
}

.amount-value { font-size: 18px; color: #1890ff; }

.record-remark {
  margin-top: 4px;
  color: #666;
  font-size: 13px;
}

.attachments { margin-top: 16px; }

.attachment-item {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #1890ff;
  margin-bottom: 4px;
}
</style>
