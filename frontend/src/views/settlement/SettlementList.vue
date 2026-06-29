<template>
  <MainLayout>
    <div class="page-container">
      <div class="page-header">
        <h2 class="page-title">结算单据</h2>
        <div class="header-actions">
          <el-button :icon="Refresh" @click="handleRefresh">刷新</el-button>
          <el-button :icon="Download">导出</el-button>
        </div>
      </div>

      <div class="filter-card">
        <el-form :model="query" label-width="120px" size="default">
          <el-row :gutter="16">
            <el-col :span="6">
              <el-form-item label="项目编号">
                <el-input v-model="query.projectNo" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="项目名称">
                <el-input v-model="query.projectName" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="创建人">
                <el-input v-model="query.creator" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="单据编号">
                <el-input v-model="query.docNo" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="PD">
                <el-input v-model="query.pd" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="状态">
                <el-select v-model="query.status" clearable placeholder="全部" style="width: 100%">
                  <el-option label="草稿" value="草稿" />
                  <el-option label="已审核,待确认" value="已审核,待确认" />
                  <el-option label="结算已确认" value="结算已确认" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="当前处理人">
                <el-input v-model="query.currentHandler" clearable />
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="结算类型">
                <el-select v-model="query.settlementType" clearable placeholder="全部" style="width: 100%">
                  <el-option label="项目结算" value="项目结算" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="初审时间">
                <el-date-picker
                  v-model="reviewDateRange"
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
              <el-form-item label="是否系统自动生成">
                <el-select v-model="query.isSystemGenerated" clearable placeholder="全部" style="width: 100%">
                  <el-option label="是" value="true" />
                  <el-option label="否" value="false" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="6">
              <el-form-item label="是否需要财务审核">
                <el-select v-model="query.requiresFinancialAudit" clearable placeholder="全部" style="width: 100%">
                  <el-option label="是" value="true" />
                  <el-option label="否" value="false" />
                </el-select>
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
        <el-table :data="tableData" border stripe>
          <el-table-column prop="docNo" label="单据编号" width="130">
            <template #default="{ row }">
              <span class="doc-link">{{ row.docNo }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="title" label="单据标题" min-width="160" show-overflow-tooltip />
          <el-table-column prop="docDate" label="单据日期" width="110" />
          <el-table-column prop="status" label="状态" width="120" />
          <el-table-column prop="creator" label="创建人" width="90" />
          <el-table-column prop="projectNo" label="项目编号" width="110" />
          <el-table-column prop="projectName" label="项目名称" min-width="140" show-overflow-tooltip />
          <el-table-column prop="product" label="产品" width="140" show-overflow-tooltip />
          <el-table-column prop="pd" label="PD" width="80" />
          <el-table-column prop="currentHandler" label="当前处理人" width="100" />
          <el-table-column label="结算收入金额" width="120" align="right">
            <template #default="{ row }">{{ formatAmount(row.totalAmount) }}</template>
          </el-table-column>
          <el-table-column label="已盖章" width="100" align="right">
            <template #default="{ row }">{{ formatAmount(row.sealedAmount) }}</template>
          </el-table-column>
          <el-table-column label="可盖章" width="100" align="right">
            <template #default="{ row }">
              {{ formatAmount(row.totalAmount - row.sealedAmount) }}
            </template>
          </el-table-column>
          <el-table-column prop="preliminaryReviewTime" label="初审时间" width="110" />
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
          <el-table-column label="是否系统自动生成" width="130">
            <template #default="{ row }">{{ row.isSystemGenerated ? '是' : '否' }}</template>
          </el-table-column>
          <el-table-column label="是否需要财务审核" width="130">
            <template #default="{ row }">{{ row.requiresFinancialAudit ? '是' : '否' }}</template>
          </el-table-column>
          <el-table-column label="操作" width="70" fixed="right">
            <template #default>
              <span class="doc-link">详情</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </MainLayout>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { Refresh, Download, Search } from '@element-plus/icons-vue'
import MainLayout from '@/components/layout/MainLayout.vue'
import { useFinanceStore } from '@/stores'
import type { SettlementQuery } from '@/types'
import { formatAmount } from '@/utils/format'

const financeStore = useFinanceStore()
const reviewDateRange = ref<string[]>([])

const query = ref<SettlementQuery>({
  projectNo: '',
  projectName: '',
  creator: '',
  docNo: '',
  pd: '',
  status: '',
  currentHandler: '',
  settlementType: '',
  isSystemGenerated: '',
  requiresFinancialAudit: '',
})

const tableData = computed(() => {
  const q = { ...query.value }
  if (reviewDateRange.value?.length === 2) {
    q.preliminaryReviewTimeFrom = reviewDateRange.value[0]
    q.preliminaryReviewTimeTo = reviewDateRange.value[1]
  }
  return financeStore.filterSettlements(q)
})

function handleSearch() {}
function handleReset() {
  query.value = {
    projectNo: '', projectName: '', creator: '', docNo: '', pd: '',
    status: '', currentHandler: '', settlementType: '',
    isSystemGenerated: '', requiresFinancialAudit: '',
  }
  reviewDateRange.value = []
}
function handleRefresh() {}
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
