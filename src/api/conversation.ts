import request, { getToken } from './request'
import type { AjaxResult, ConversationVO, ConversationMessageVO, SendMessageRequest, MessageFeedbackRequest } from '@/types'

export function createConversation() {
  return request.post<AjaxResult<ConversationVO>>('/conversations')
}

export function getConversations() {
  return request.get<AjaxResult<ConversationVO[]>>('/conversations')
}

export function getConversation(conversationId: number) {
  return request.get<AjaxResult<ConversationVO>>(`/conversations/${conversationId}`)
}

export function sendMessage(data: SendMessageRequest) {
  return request.post<AjaxResult<ConversationMessageVO>>('/conversations/messages', data)
}

export function getMessages(conversationId: number) {
  return request.get<AjaxResult<ConversationMessageVO[]>>(`/conversations/${conversationId}/messages`)
}

export function closeConversation(conversationId: number) {
  return request.put<AjaxResult<string>>(`/conversations/${conversationId}/close`)
}

export function submitFeedback(messageId: number, data: MessageFeedbackRequest) {
  return request.post<AjaxResult<string>>(`/conversations/${messageId}/feedback`, data)
}

export function streamMessage(
  conversationId: number,
  content: string,
  onMessage: (text: string) => void,
  onDone: () => void,
  onError: (err: Event) => void,
): AbortController {
  const controller = new AbortController()
  const token = getToken()
  const params = new URLSearchParams({ conversationId: String(conversationId), content })
  const url = `/api/conversations/messages/stream?${params.toString()}`

  fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    signal: controller.signal,
  })
    .then(async (response) => {
      if (!response.ok) throw new Error('SSE connection failed')
      const reader = response.body?.getReader()
      if (!reader) throw new Error('No reader')
      const decoder = new TextDecoder()
      let buffer = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''

        for (const line of lines) {
          if (line.startsWith('data:')) {
            const data = line.slice(5).trim()
            if (data === '[DONE]') {
              onDone()
              return
            }
            onMessage(data)
          } else if (line.startsWith('event:done')) {
            onDone()
            return
          }
        }
      }
      onDone()
    })
    .catch((err) => {
      if ((err as Error).name !== 'AbortError') {
        onError(err as Event)
      }
    })

  return controller
}
