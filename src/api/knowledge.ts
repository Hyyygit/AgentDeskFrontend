import request from './request'
import type { AjaxResult, TableDataInfo, KnowledgeDocVO, KnowledgeDocQueryParams, KnowledgeDraftVO } from '@/types'

// Doc APIs
export function createDoc(data: Partial<KnowledgeDocVO>) {
  return request.post<AjaxResult<KnowledgeDocVO>>('/knowledge/docs', data)
}

export function updateDoc(docId: number, data: Partial<KnowledgeDocVO>) {
  return request.put<AjaxResult<KnowledgeDocVO>>(`/knowledge/docs/${docId}`, data)
}

export function getDocList(params: KnowledgeDocQueryParams) {
  return request.get<AjaxResult<TableDataInfo<KnowledgeDocVO>>>('/knowledge/docs', { params })
}

export function getDocDetail(docId: number) {
  return request.get<AjaxResult<KnowledgeDocVO>>(`/knowledge/docs/${docId}`)
}

export function publishDoc(docId: number) {
  return request.put<AjaxResult<string>>(`/knowledge/docs/${docId}/publish`)
}

export function archiveDoc(docId: number) {
  return request.put<AjaxResult<string>>(`/knowledge/docs/${docId}/archive`)
}

export function deleteDoc(docId: number) {
  return request.delete<AjaxResult<string>>(`/knowledge/docs/${docId}`)
}

export function searchDocs(keyword: string, category?: string) {
  return request.get<AjaxResult<KnowledgeDocVO[]>>('/knowledge/search', { params: { keyword, category } })
}

// Draft APIs
export function createDraft(data: Partial<KnowledgeDraftVO>) {
  return request.post<AjaxResult<KnowledgeDraftVO>>('/knowledge/drafts', data)
}

export function getDraftList() {
  return request.get<AjaxResult<KnowledgeDraftVO[]>>('/knowledge/drafts')
}

export function getDraftDetail(draftId: number) {
  return request.get<AjaxResult<KnowledgeDraftVO>>(`/knowledge/drafts/${draftId}`)
}

export function reviewDraft(draftId: number, reviewStatus: string, reviewComment?: string) {
  return request.post<AjaxResult<string>>(`/knowledge/drafts/${draftId}/review`, null, {
    params: { reviewStatus, reviewComment },
  })
}

export function approveDraft(draftId: number) {
  return request.post<AjaxResult<string>>(`/knowledge/drafts/${draftId}/approve`)
}
