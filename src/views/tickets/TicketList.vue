<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { getTicketList } from '@/api/ticket'
import { TICKET_STATUS, TICKET_CATEGORY, TICKET_PRIORITY, getTicketStatusTag } from '@/utils/constants'
import type { TicketVO, TicketQueryParams } from '@/types'

const router = useRouter()
const loading = ref(false)
const list = ref<TicketVO[]>([])
const total = ref(0)

const query = reactive<TicketQueryParams>({
  pageNum: 1,
  pageSize: 10,
})

async function fetchList() {
  loading.value = true
  try {
    const res = await getTicketList(query)
    const data = res.data.data
    list.value = data?.rows || []
    total.value = data?.total || 0
  } finally {
    loading.value = false
  }
}

function handlePageChange(page: number) {
  query.pageNum = page
  fetchList()
}

function handleSizeChange(size: number) {
  query.pageSize = size
  query.pageNum = 1
  fetchList()
}

function viewDetail(id: number) {
  router.push(`/tickets/${id}`)
}

function handleSearch() {
  query.pageNum = 1
  fetchList()
}

function handleReset() {
  query.ticketNo = undefined
  query.status = undefined
  query.ticketCategory = undefined
  query.priority = undefined
  query.pageNum = 1
  fetchList()
}

onMounted(fetchList)
</script>

<template>
  <div class="ticket-page">
    <el-card class="filter-card">
      <el-form :model="query" inline>
        <el-form-item label="工单编号">
          <el-input v-model="query.ticketNo" placeholder="编号" clearable style="width: 160px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width: 130px">
            <el-option v-for="(label, val) in TICKET_STATUS" :key="val" :label="label" :value="Number(val)" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类">
          <el-select v-model="query.ticketCategory" placeholder="全部" clearable style="width: 130px">
            <el-option v-for="(label, val) in TICKET_CATEGORY" :key="val" :label="label" :value="Number(val)" />
          </el-select>
        </el-form-item>
        <el-form-item label="优先级">
          <el-select v-model="query.priority" placeholder="全部" clearable style="width: 130px">
            <el-option v-for="(label, val) in TICKET_PRIORITY" :key="val" :label="label" :value="Number(val)" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table :data="list" v-loading="loading" stripe style="width: 100%">
        <el-table-column prop="ticketNo" label="工单编号" width="180" />
        <el-table-column prop="summary" label="摘要" min-width="200" show-overflow-tooltip />
        <el-table-column label="分类" width="100">
          <template #default="{ row }">
            {{ TICKET_CATEGORY[row.ticketCategory] || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="优先级" width="90">
          <template #default="{ row }">
            <span :style="{ color: row.priority === 1 ? '#F56C6C' : row.priority === 2 ? '#E6A23C' : '#409EFF' }">
              {{ TICKET_PRIORITY[row.priority] || '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getTicketStatusTag(row.status)">
              {{ TICKET_STATUS[row.status] || '-' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="viewDetail(row.id)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.ticket-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.filter-card {
  margin-bottom: 0;
}
.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
