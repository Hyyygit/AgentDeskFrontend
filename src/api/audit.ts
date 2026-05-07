import request from './request'
import type { AjaxResult, TableDataInfo, AgentRunLogVO, AgentRunQueryParams, TicketActionLogVO } from '@/types'

export function getAgentRuns(params: AgentRunQueryParams) {
  return request.get<AjaxResult<TableDataInfo<AgentRunLogVO>>>('/audit/agent-runs', { params })
}

export function getAgentRunDetail(requestId: string) {
  return request.get<AjaxResult<AgentRunLogVO[]>>(`/audit/agent-runs/${requestId}`)
}

export function getTicketActionLogs(ticketId: number) {
  return request.get<AjaxResult<TicketActionLogVO[]>>(`/log/ticket-actions/${ticketId}`)
}
