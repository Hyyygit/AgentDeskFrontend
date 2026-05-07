<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { getAgentRuns } from '@/api/audit'
import type { AgentRunLogVO, AgentRunQueryParams } from '@/types'

const loading = ref(false)
const list = ref<AgentRunLogVO[]>([])
const total = ref(0)

const query = reactive<AgentRunQueryParams>({
  pageNum: 1,
  pageSize: 10,
})

async function fetchList() {
  loading.value = true
  try {
    const res = await getAgentRuns(query)
    list.value = res.data.data?.rows || []
    total.value = res.data.data?.total || 0
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.pageNum = 1
  fetchList()
}

function handlePageChange(page: number) {
  query.pageNum = page
  fetchList()
}

onMounted(fetchList)
</script>

<template>
  <div class="audit-page">
    <el-card class="filter-card">
      <el-form :model="query" inline>
        <el-form-item label="Agent">
          <el-input v-model="query.agentName" placeholder="Agent名称" clearable style="width: 160px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.runStatus" placeholder="全部" clearable style="width: 130px">
            <el-option label="成功" value="SUCCESS" />
            <el-option label="失败" value="FAILED" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="requestId" label="请求ID" width="220" show-overflow-tooltip />
        <el-table-column prop="agentName" label="Agent" width="120" />
        <el-table-column label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.runStatus === 'SUCCESS' ? 'success' : 'danger'">
              {{ row.runStatus === 'SUCCESS' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="confidence" label="置信度" width="100">
          <template #default="{ row }">{{ row.confidence ? (row.confidence * 100).toFixed(0) + '%' : '-' }}</template>
        </el-table-column>
        <el-table-column prop="gateResult" label="门控结果" width="110" />
        <el-table-column prop="costTokens" label="Token" width="80" />
        <el-table-column prop="latencyMs" label="耗时(ms)" width="100" />
        <el-table-column prop="errorMessage" label="错误信息" min-width="150" show-overflow-tooltip />
        <el-table-column prop="createTime" label="时间" width="170" />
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
    </el-card>
  </div>
</template>

<style scoped>
.audit-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
