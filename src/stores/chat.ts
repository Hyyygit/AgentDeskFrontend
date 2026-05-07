import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ConversationVO, ConversationMessageVO } from '@/types'
import { getConversations, getMessages, sendMessage as sendMsgApi, createConversation } from '@/api/conversation'

export const useChatStore = defineStore('chat', () => {
  const conversations = ref<ConversationVO[]>([])
  const activeConversationId = ref<number | null>(null)
  const messages = ref<ConversationMessageVO[]>([])
  const streaming = ref(false)
  const streamAbortController = ref<AbortController | null>(null)

  const activeConversation = computed(() =>
    conversations.value.find((c) => c.id === activeConversationId.value) || null,
  )

  async function fetchConversations() {
    const res = await getConversations()
    conversations.value = res.data.data || []
  }

  async function selectConversation(id: number) {
    activeConversationId.value = id
    const res = await getMessages(id)
    messages.value = res.data.data || []
  }

  async function sendMessage(content: string) {
    let convId = activeConversationId.value
    if (!convId) {
      const res = await createConversation()
      convId = res.data.data.id
      activeConversationId.value = convId
      await fetchConversations()
    }

    // Optimistically add user message
    const tempUserMsg: ConversationMessageVO = {
      id: 0,
      conversationId: convId,
      requestId: '',
      senderId: 0,
      senderType: 1,
      messageType: 1,
      content,
      extraJson: '',
      createTime: new Date().toISOString(),
    }
    messages.value.push(tempUserMsg)

    // Send to backend
    const res = await sendMsgApi({ content, conversationId: convId })
    const agentMsg = res.data.data

    // Replace or add agent message
    messages.value.push({
      ...agentMsg,
      id: agentMsg.id || Date.now(),
    })
  }

  function addMessageFromStream(content: string) {
    messages.value.push({
      id: Date.now(),
      conversationId: activeConversationId.value || 0,
      requestId: '',
      senderId: 0,
      senderType: 2,
      messageType: 1,
      content,
      extraJson: '',
      createTime: new Date().toISOString(),
    })
  }

  function cancelStream() {
    streamAbortController.value?.abort()
    streaming.value = false
  }

  return {
    conversations,
    activeConversationId,
    messages,
    streaming,
    activeConversation,
    fetchConversations,
    selectConversation,
    sendMessage,
    addMessageFromStream,
    cancelStream,
  }
})
