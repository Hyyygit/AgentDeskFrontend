import request from './request'
import type { AjaxResult, DashboardData, HealthData, SystemConfig } from '@/types'

export function getHealth() {
  return request.get<AjaxResult<HealthData>>('/admin/health')
}

export function getDashboard() {
  return request.get<AjaxResult<DashboardData>>('/admin/dashboard')
}

export function getSystemConfig() {
  return request.get<AjaxResult<SystemConfig>>('/admin/config')
}

export function updateSystemConfig(config: Partial<SystemConfig>) {
  return request.put<AjaxResult<string>>('/admin/config/', config)
}
