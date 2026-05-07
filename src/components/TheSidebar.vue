<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'

defineProps<{ collapsed: boolean }>()

const router = useRouter()
const route = useRoute()

interface MenuItem {
  path: string
  title: string
  icon: string
}

const menuItems: MenuItem[] = [
  { path: '/conversations', title: '智能对话', icon: 'ChatDotRound' },
  { path: '/tickets', title: '工单管理', icon: 'Tickets' },
  { path: '/knowledge/docs', title: '知识文档', icon: 'Document' },
  { path: '/knowledge/drafts', title: '知识草稿', icon: 'EditPen' },
  { path: '/notifications', title: '通知中心', icon: 'Bell' },
  { path: '/audit/agent-runs', title: '运行日志', icon: 'Monitor' },
  { path: '/admin/health', title: '系统管理', icon: 'Setting' },
  { path: '/profile', title: '个人中心', icon: 'User' },
]

const activeMenu = computed(() => {
  const p = route.path
  if (p.startsWith('/tickets')) return '/tickets'
  if (p.startsWith('/knowledge/docs')) return '/knowledge/docs'
  if (p.startsWith('/knowledge/drafts')) return '/knowledge/drafts'
  if (p.startsWith('/audit')) return '/audit/agent-runs'
  if (p.startsWith('/admin')) return '/admin/health'
  return p
})

function navigate(path: string) {
  router.push(path)
}
</script>

<template>
  <div class="sidebar">
    <div class="logo">
      <span v-if="!collapsed" class="logo-text">AgentDesk</span>
      <span v-else class="logo-short">AD</span>
    </div>
    <el-menu
      :default-active="activeMenu"
      :collapse="collapsed"
      background-color="#304156"
      text-color="#bfcbd9"
      active-text-color="#409eff"
      router
      class="sidebar-menu"
    >
      <el-menu-item v-for="item in menuItems" :key="item.path" :index="item.path" @click="navigate(item.path)">
        <el-icon><component :is="item.icon" /></el-icon>
        <template #title>{{ item.title }}</template>
      </el-menu-item>
    </el-menu>
  </div>
</template>

<style scoped>
.sidebar {
  height: 100%;
  display: flex;
  flex-direction: column;
}
.logo {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 20px;
  font-weight: bold;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}
.logo-short {
  font-size: 18px;
}
.sidebar-menu {
  border-right: none;
  flex: 1;
}
</style>
