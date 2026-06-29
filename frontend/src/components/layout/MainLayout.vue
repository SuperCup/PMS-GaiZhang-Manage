<template>
  <div class="main-layout">
    <header class="top-header">
      <div class="header-left">
        <span class="logo">精明购 PMS</span>
        <el-input
          v-model="searchKeyword"
          placeholder="搜索..."
          class="global-search"
          :prefix-icon="Search"
          clearable
        />
      </div>
      <div class="header-right">
        <span class="header-link">工具</span>
        <span class="header-link">消息</span>
        <span class="header-link">文档</span>
        <span class="user-name">{{ userStore.currentDisplayName() }}</span>
      </div>
    </header>

    <div class="layout-body">
      <aside class="sidebar">
        <el-menu
          :default-active="activeMenu"
          :default-openeds="defaultOpeneds"
          background-color="#1d2b3a"
          text-color="#b8c5d3"
          active-text-color="#fff"
          router
        >
          <el-sub-menu index="overview">
            <template #title>
              <el-icon><DataBoard /></el-icon>
              <span>概览</span>
            </template>
          </el-sub-menu>

          <el-sub-menu index="finance">
            <template #title>
              <el-icon><Money /></el-icon>
              <span>财务管理</span>
            </template>
            <el-menu-item index="/quotation">
              <span>报价单据</span>
            </el-menu-item>
            <el-menu-item index="/settlement">
              <span>结算单据</span>
            </el-menu-item>
            <el-menu-item index="/seal/finance-list">
              <span>盖章申请</span>
            </el-menu-item>
          </el-sub-menu>

          <el-sub-menu index="project">
            <template #title>
              <el-icon><Folder /></el-icon>
              <span>项目管理</span>
            </template>
            <el-menu-item index="/seal/list">
              <span>盖章申请</span>
            </el-menu-item>
          </el-sub-menu>
        </el-menu>
      </aside>

      <main class="main-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const userStore = useUserStore()
const searchKeyword = ref('')

const activeMenu = computed(() => {
  if (route.path.startsWith('/seal/finance-list')) return '/seal/finance-list'
  if (route.path.startsWith('/seal')) {
    return route.query.mode === 'finance' ? '/seal/finance-list' : '/seal/list'
  }
  return route.path
})

const defaultOpeneds = computed(() =>
  route.query.mode === 'finance' || route.path.startsWith('/seal/finance-list')
    ? ['finance']
    : ['project']
)
</script>

<style scoped>
.main-layout {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.top-header {
  height: 50px;
  background: #fff;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 24px;
}

.logo {
  font-size: 16px;
  font-weight: 700;
  color: #1890ff;
  white-space: nowrap;
}

.global-search {
  width: 240px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
  font-size: 13px;
  color: #666;
}

.header-link {
  cursor: pointer;
}

.header-link:hover {
  color: #1890ff;
}

.user-name {
  color: #333;
  font-weight: 500;
}

.layout-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.sidebar {
  width: 200px;
  background: #1d2b3a;
  flex-shrink: 0;
  overflow-y: auto;
}

.sidebar :deep(.el-menu) {
  border-right: none;
}

.sidebar :deep(.el-sub-menu__title:hover),
.sidebar :deep(.el-menu-item:hover) {
  background-color: #263445 !important;
}

.sidebar :deep(.el-menu-item.is-active) {
  background-color: #1890ff !important;
}

.main-content {
  flex: 1;
  overflow-y: auto;
  background: #f0f2f5;
}
</style>
