<script setup lang="ts">
import { onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationStore } from '@/stores/notification'

defineProps<{ collapsed: boolean }>()
const emit = defineEmits<{ toggle: [] }>()

const authStore = useAuthStore()
const notificationStore = useNotificationStore()
const router = useRouter()

onMounted(async () => {
  await authStore.fetchProfile()
  notificationStore.fetchUnreadCount()
})

function handleLogout() {
  authStore.logout()
}

function goProfile() {
  router.push('/profile')
}

function toggle() {
  emit('toggle')
}
</script>

<template>
  <div class="header-bar">
    <div class="header-left">
      <el-icon class="collapse-btn" @click="toggle" :size="20">
        <Fold v-if="!collapsed" />
        <Expand v-else />
      </el-icon>
    </div>
    <div class="header-right">
      <el-badge :value="notificationStore.unreadCount" :hidden="notificationStore.unreadCount === 0" class="header-item">
        <el-icon :size="20" @click="router.push('/notifications')" style="cursor: pointer">
          <Bell />
        </el-icon>
      </el-badge>
      <el-dropdown trigger="click" class="header-item">
        <span class="user-info">
          <el-icon :size="20"><UserFilled /></el-icon>
          <span class="username">{{ authStore.user?.realName || authStore.user?.userName || '用户' }}</span>
        </span>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item @click="goProfile">个人中心</el-dropdown-item>
            <el-dropdown-item divided @click="handleLogout">退出登录</el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<style scoped>
.header-bar {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.header-left {
  display: flex;
  align-items: center;
}
.collapse-btn {
  cursor: pointer;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 24px;
}
.header-item {
  cursor: pointer;
}
.user-info {
  display: flex;
  align-items: center;
  gap: 6px;
}
.username {
  font-size: 14px;
  color: #333;
}
</style>
