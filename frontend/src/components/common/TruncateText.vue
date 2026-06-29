<template>
  <el-tooltip v-if="isTruncated(text, maxLen)" :content="text" placement="top" :show-after="300">
    <span class="truncate-text">{{ truncateText(text, maxLen) }}</span>
  </el-tooltip>
  <span v-else class="truncate-text">{{ text || '-' }}</span>
</template>

<script setup lang="ts">
import { truncateText, isTruncated } from '@/utils/text'

defineProps<{
  text: string
  maxLen?: number
}>()
</script>

<style scoped>
.truncate-text {
  cursor: default;
}
</style>
