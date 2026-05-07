import request from './request'
import type { AjaxResult, TableDataInfo, UserVO } from '@/types'

export function getProfile() {
  return request.get<AjaxResult<UserVO>>('/user/profile')
}

export function updateProfile(data: Partial<UserVO>) {
  return request.put<AjaxResult<string>>('/user/profile', data)
}

export function changePassword(data: { oldPassword: string; newPassword: string }) {
  return request.put<AjaxResult<string>>('/user/password', data)
}

export function getUserList(keyword?: string) {
  return request.get<AjaxResult<TableDataInfo<UserVO>>>('/user/list', { params: { keyword } })
}
