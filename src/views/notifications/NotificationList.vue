<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { getNotificationList, markAsRead } from '@/api/notification'
import { ElMessage } from 'element-plus'
import { useNotificationStore } from '@/stores/notification'
import type { NotificationVO } from '@/types'

const notificationStore = useNotificationStore()
const loading = ref(false)
const list = ref<NotificationVO[]>([])
const total = ref(0)

const query = reactive({
  pageNum: 1,
  pageSize: 10,
})

async function fetchList() {
  loading.value = true
  try {
    const res = await getNotificationList(query.pageNum, query.pageSize)
    list.value = res.data.data?.rows || []
    total.value = res.data.data?.total || 0
  } finally {
    loading.value = false
  }
}

async function handleMarkRead(id: number) {
  try {
    await markAsRead(id)
    ElMessage.success('已标记为已读')
    fetchList()
    notificationStore.fetchUnreadCount()
  } catch { /* handled */ }
}

function handlePageChange(page: number) {
  query.pageNum = page
  fetchList()
}

onMounted(fetchList)
</script>

<template>
  <div class="notification-page">
    <el-card>
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="title" label="标题" min-width="200" />
        <el-table-column prop="content" label="内容" min-width="300" show-overflow-tooltip />
        <el-table-column prop="type" label="类型" width="100" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.isRead ? 'info' : 'warning'">{{ row.isRead ? '已读' : '未读' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="时间" width="170" />
        <el-table-column label="操作" width="120">
          <template #default="{ row }">
            <el-button v-if="!row.isRead" type="primary" link size="small" @click="handleMarkRead(row.id)">标为已读</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="query.pageNum"
          :total="total"
          :page-size="query.pageSize"
          layout="total, prev, pager, next"
          @current-change="handlePageChange"
        />
      </div>
      <el-empty v-if="list.length === 0 && !loading" description="暂无通知" />
    </el-card>
  </div>
</template>

<style scoped>
.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
