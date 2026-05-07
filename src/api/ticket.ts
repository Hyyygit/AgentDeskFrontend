import request from './request'
import type { AjaxResult, TableDataInfo, TicketVO, TicketCreateRequest, TicketQueryParams, TicketActionLogVO, TicketStats } from '@/types'

export function createTicket(data: TicketCreateRequest) {
  return request.post<AjaxResult<TicketVO>>('/tickets/', data)
}

export function getTicketList(params: TicketQueryParams) {
  return request.get<AjaxResult<TableDataInfo<TicketVO>>>('/tickets/', { params })
}

export function getTicketDetail(ticketId: number) {
  return request.get<AjaxResult<TicketVO>>(`/tickets/${ticketId}`)
}

export function updateTicketStatus(ticketId: number, newStatus: number, remark?: string) {
  return request.put<AjaxResult<TicketVO>>(`/tickets/${ticketId}/status`, null, {
    params: { newStatus, remark },
  })
}

export function assignTicket(ticketId: number, assignedUserId?: number, assignedGroup?: string) {
  return request.put<AjaxResult<TicketVO>>(`/tickets/${ticketId}/assign`, null, {
    params: { assignedUserId, assignedGroup },
  })
}

export function updateTicketPriority(ticketId: number, priority: number) {
  return request.put<AjaxResult<TicketVO>>(`/tickets/${ticketId}/priority`, null, {
    params: { priority },
  })
}

export function addTicketComment(ticketId: number, comment: string) {
  return request.post<AjaxResult<string>>(`/tickets/${ticketId}/comments`, { comment })
}

export function getTicketTimeline(ticketId: number) {
  return request.get<AjaxResult<TicketActionLogVO[]>>(`/tickets/${ticketId}/timeline`)
}

export function getTicketStats() {
  return request.get<AjaxResult<TicketStats>>('/tickets/stats')
}
