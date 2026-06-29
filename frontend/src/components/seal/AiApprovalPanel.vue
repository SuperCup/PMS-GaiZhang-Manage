<template>
  <div class="ai-panel" :class="`risk-${suggestion.riskLevel}`">
    <div class="ai-header">
      <div class="ai-title">
        <el-icon class="ai-icon"><MagicStick /></el-icon>
        AI 审批建议
      </div>
      <el-tag :type="tagType" size="small">{{ suggestion.recommendation }}</el-tag>
    </div>
    <p class="ai-summary">{{ suggestion.summary }}</p>
    <div class="ai-items">
      <div
        v-for="(item, idx) in suggestion.items"
        :key="idx"
        class="ai-item"
        :class="`item-${item.level}`"
      >
        <el-icon>
          <CircleCheck v-if="item.level === 'pass'" />
          <Warning v-else-if="item.level === 'warning'" />
          <CircleClose v-else />
        </el-icon>
        <div>
          <div class="item-title">{{ item.title }}</div>
          <div class="item-detail">{{ item.detail }}</div>
        </div>
      </div>
    </div>
    <div class="ai-footer">生成时间：{{ suggestion.generatedAt }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { MagicStick, CircleCheck, Warning, CircleClose } from '@element-plus/icons-vue'
import type { AiApprovalSuggestion } from '@/types'

const props = defineProps<{ suggestion: AiApprovalSuggestion }>()

const tagType = computed(() => {
  const map = { pass: 'success', warning: 'warning', block: 'danger' } as const
  return map[props.suggestion.riskLevel]
})
</script>

<style scoped>
.ai-panel {
  border-radius: 6px;
  padding: 16px 20px;
  margin-bottom: 20px;
  border: 1px solid #e8e8e8;
  background: linear-gradient(135deg, #f8f9ff 0%, #fff 100%);
}

.ai-panel.risk-block {
  border-color: #ffccc7;
  background: linear-gradient(135deg, #fff2f0 0%, #fff 100%);
}

.ai-panel.risk-warning {
  border-color: #ffe58f;
  background: linear-gradient(135deg, #fffbe6 0%, #fff 100%);
}

.ai-panel.risk-pass {
  border-color: #b7eb8f;
  background: linear-gradient(135deg, #f6ffed 0%, #fff 100%);
}

.ai-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.ai-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 15px;
  font-weight: 600;
  color: #333;
}

.ai-icon {
  color: #722ed1;
}

.ai-summary {
  color: #666;
  font-size: 13px;
  margin-bottom: 12px;
  line-height: 1.6;
}

.ai-items {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.ai-item {
  display: flex;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 4px;
  font-size: 13px;
  background: #fafafa;
}

.item-pass .el-icon { color: #52c41a; }
.item-warning .el-icon { color: #fa8c16; }
.item-block .el-icon { color: #ff4d4f; }

.item-title {
  font-weight: 500;
  color: #333;
  margin-bottom: 2px;
}

.item-detail {
  color: #666;
  font-size: 12px;
}

.ai-footer {
  margin-top: 10px;
  font-size: 12px;
  color: #999;
}
</style>
