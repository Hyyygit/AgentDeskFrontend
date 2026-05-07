import request from './request'
import type { AjaxResult, TableDataInfo, NotificationVO, UnreadCount } from '@/types'

export function getNotificationList(pageNum?: number, pageSize?: number) {
  return request.get<AjaxResult<TableDataInfo<NotificationVO>>>('/notifications/', { params: { pageNum, pageSize } })
}

export function markAsRead(id: number) {
  return request.put<AjaxResult<string>>(`/notifications/${id}/read`)
}

export function getUnreadCount() {
  return request.get<AjaxResult<UnreadCount>>('/notifications/unread-count')
}
