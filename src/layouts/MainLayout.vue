<script setup lang="ts">
import { ref, computed } from 'vue'
import { useRoute } from 'vue-router'
import TheSidebar from '@/components/TheSidebar.vue'
import TheHeader from '@/components/TheHeader.vue'

const route = useRoute()
const isCollapsed = ref(false)

const breadcrumbs = computed(() => {
  const items: { title: string; path?: string }[] = [{ title: '首页', path: '/conversations' }]
  const name = route.name as string
  if (name === 'Conversations') items.push({ title: '智能对话' })
  else if (name === 'Tickets') items.push({ title: '工单管理' })
  else if (name === 'TicketDetail') items.push({ title: '工单详情' })
  else if (name === 'KnowledgeDocs' || name === 'KnowledgeDocNew') items.push({ title: '知识文档' })
  else if (name === 'KnowledgeDocDetail' || name === 'KnowledgeDocEdit') {
    items.push({ title: '知识文档', path: '/knowledge/docs' })
    items.push({ title: '文档详情' })
  }
  else if (name === 'KnowledgeDrafts') items.push({ title: '知识草稿' })
  else if (name === 'KnowledgeDraftDetail') {
    items.push({ title: '知识草稿', path: '/knowledge/drafts' })
    items.push({ title: '草稿详情' })
  }
  else if (name === 'Notifications') items.push({ title: '通知中心' })
  else if (name === 'AgentRuns') items.push({ title: 'Agent运行日志' })
  else if (name === 'Profile') items.push({ title: '个人中心' })
  else if (name === 'AdminHealth') items.push({ title: '系统管理' })
  return items
})

function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value
}
</script>

<template>
  <el-container class="main-layout">
    <el-aside :width="isCollapsed ? '64px' : '220px'" class="layout-aside">
      <TheSidebar :collapsed="isCollapsed" />
    </el-aside>
    <el-container>
      <el-header class="layout-header">
        <TheHeader :collapsed="isCollapsed" @toggle="toggleCollapse" />
      </el-header>
      <el-main class="layout-main">
        <el-breadcrumb v-if="breadcrumbs.length > 1" class="breadcrumb">
          <el-breadcrumb-item
            v-for="(item, idx) in breadcrumbs"
            :key="idx"
            :to="item.path ? { path: item.path } : undefined"
          >
            {{ item.title }}
          </el-breadcrumb-item>
        </el-breadcrumb>
        <RouterView />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.main-layout {
  height: 100vh;
}
.layout-aside {
  background-color: #304156;
  transition: width 0.3s;
  overflow: hidden;
}
.layout-header {
  background: #fff;
  border-bottom: 1px solid #e6e6e6;
  padding: 0 20px;
  height: 56px;
  display: flex;
  align-items: center;
}
.layout-main {
  background: #f0f2f5;
  min-height: calc(100vh - 56px);
}
.breadcrumb {
  margin-bottom: 16px;
}
</style>
