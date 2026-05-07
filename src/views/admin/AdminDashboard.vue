<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getHealth, getDashboard, getSystemConfig } from '@/api/admin'
import type { DashboardData, HealthData, SystemConfig } from '@/types'

const dashboard = ref<DashboardData | null>(null)
const health = ref<HealthData | null>(null)
const config = ref<SystemConfig | null>(null)
const loading = ref(false)

async function fetchData() {
  loading.value = true
  try {
    const [dRes, hRes, cRes] = await Promise.all([getDashboard(), getHealth(), getSystemConfig()])
    dashboard.value = dRes.data.data
    health.value = hRes.data.data
    config.value = cRes.data.data
  } finally {
    loading.value = false
  }
}

onMounted(fetchData)
</script>

<template>
  <div class="admin-page" v-loading="loading">
    <el-row :gutter="16" v-if="dashboard">
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-value">{{ dashboard.totalServices }}</div>
          <div class="stat-label">总服务数</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-value" style="color: #67C23A">{{ dashboard.healthyServices }}</div>
          <div class="stat-label">健康服务</div>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="stat-card">
          <div class="stat-value">{{ dashboard.uptime }}</div>
          <div class="stat-label">运行时间</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card v-if="health" class="section-card">
      <template #header><span>服务健康状态</span></template>
      <el-table :data="Object.entries(health).map(([k, v]) => ({ service: k, status: v }))" stripe>
        <el-table-column prop="service" label="服务名称" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'UP' ? 'success' : 'danger'">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-card v-if="config" class="section-card">
      <template #header><span>系统配置</span></template>
      <el-descriptions :column="2" border>
        <el-descriptions-item label="系统名称">{{ config.systemName }}</el-descriptions-item>
        <el-descriptions-item label="版本">{{ config.version }}</el-descriptions-item>
        <el-descriptions-item label="环境">{{ config.environment }}</el-descriptions-item>
        <el-descriptions-item label="上传限制">{{ config.maxUploadSize }}</el-descriptions-item>
        <el-descriptions-item label="会话超时">{{ config.sessionTimeout }} 分钟</el-descriptions-item>
      </el-descriptions>
    </el-card>
  </div>
</template>

<style scoped>
.admin-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.stat-card {
  text-align: center;
}
.stat-value {
  font-size: 32px;
  font-weight: bold;
  color: #409eff;
}
.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 8px;
}
.section-card {
  margin-bottom: 0;
}
</style>
