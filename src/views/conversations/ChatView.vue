<script setup lang="ts">
import { ref, onMounted, nextTick, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useChatStore } from '@/stores/chat'
import { createConversation, streamMessage } from '@/api/conversation'
import { renderMarkdown } from '@/utils/markdown'
import { SENDER_TYPE } from '@/utils/constants'
import type { ConversationVO, ConversationMessageVO } from '@/types'

const chatStore = useChatStore()
const inputContent = ref('')
const sending = ref(false)
const streaming = ref(false)
const streamingText = ref('')
const streamAbort = ref<AbortController | null>(null)
const messageContainer = ref<HTMLElement>()

onMounted(async () => {
  await chatStore.fetchConversations()
})

watch(
  () => chatStore.messages,
  () => {
    nextTick(() => {
      if (messageContainer.value) {
        messageContainer.value.scrollTop = messageContainer.value.scrollHeight
      }
    })
  },
  { deep: true },
)

function selectConversation(conv: ConversationVO) {
  chatStore.selectConversation(conv.id)
}

async function createNewConversation() {
  try {
    const res = await createConversation()
    const newConv = res.data.data
    chatStore.activeConversationId = newConv.id
    chatStore.messages = []
    await chatStore.fetchConversations()
  } catch {
    // handled
  }
}

async function handleSend() {
  const content = inputContent.value.trim()
  if (!content || sending.value || streaming.value) return

  inputContent.value = ''
  sending.value = true

  let convId = chatStore.activeConversationId
  if (!convId) {
    try {
      const res = await createConversation()
      convId = res.data.data.id
      chatStore.activeConversationId = convId
      await chatStore.fetchConversations()
    } catch {
      ElMessage.error('创建会话失败')
      sending.value = false
      return
    }
  }

  // Add user message
  const userMsg: ConversationMessageVO = {
    id: Date.now(),
    conversationId: convId,
    requestId: '',
    senderId: 0,
    senderType: 1,
    messageType: 1,
    content,
    extraJson: '',
    createTime: new Date().toISOString(),
  }
  chatStore.messages = [...chatStore.messages, userMsg]

  // Create streaming placeholder
  const streamMsg: ConversationMessageVO = {
    id: Date.now() + 1,
    conversationId: convId,
    requestId: '',
    senderId: 0,
    senderType: 2,
    messageType: 1,
    content: '',
    extraJson: '',
    createTime: new Date().toISOString(),
  }
  chatStore.messages = [...chatStore.messages, streamMsg]
  streamingText.value = ''
  streaming.value = true
  sending.value = false

  streamAbort.value = streamMessage(
    convId,
    content,
    (text: string) => {
      streamingText.value += text
      // Update streaming message in-place
      const msgs = [...chatStore.messages]
      msgs[msgs.length - 1] = { ...msgs[msgs.length - 1], content: streamingText.value }
      chatStore.messages = msgs
    },
    () => {
      streaming.value = false
      streamAbort.value = null
    },
    (err: Event) => {
      streaming.value = false
      streamAbort.value = null
      console.error('SSE error:', err)
    },
  )
}

function cancelStream() {
  streamAbort.value?.abort()
  streaming.value = false
}

function formatTime(time: string) {
  if (!time) return ''
  const d = new Date(time)
  return d.toLocaleString('zh-CN')
}

function getSenderLabel(type: number) {
  return SENDER_TYPE[type] || '未知'
}
</script>

<template>
  <div class="chat-page">
    <div class="chat-left">
      <div class="conv-header">
        <span>会话列表</span>
        <el-button type="primary" size="small" @click="createNewConversation">新会话</el-button>
      </div>
      <div class="conv-list">
        <div
          v-for="conv in chatStore.conversations"
          :key="conv.id"
          class="conv-item"
          :class="{ active: conv.id === chatStore.activeConversationId }"
          @click="selectConversation(conv)"
        >
          <div class="conv-no">{{ conv.conversationNo }}</div>
          <div class="conv-time">{{ formatTime(conv.lastMessageTime) }}</div>
        </div>
        <el-empty v-if="chatStore.conversations.length === 0" description="暂无会话" />
      </div>
    </div>
    <div class="chat-right">
      <div v-if="!chatStore.activeConversationId" class="chat-placeholder">
        <el-empty description="选择一个会话或创建新会话开始对话" />
      </div>
      <template v-else>
        <div class="chat-messages" ref="messageContainer">
          <div
            v-for="msg in chatStore.messages"
            :key="msg.id"
            class="message-row"
            :class="msg.senderType === 1 ? 'user-row' : 'agent-row'"
          >
            <div class="message-bubble" :class="msg.senderType === 1 ? 'user-bubble' : 'agent-bubble'">
              <div class="message-sender">{{ getSenderLabel(msg.senderType) }}</div>
              <div class="message-content" v-html="renderMarkdown(msg.content || '正在思考...')"></div>
              <div class="message-time">{{ formatTime(msg.createTime) }}</div>
            </div>
          </div>
          <div v-if="chatStore.messages.length === 0" class="empty-hint">发送消息开始对话</div>
        </div>
        <div class="chat-input">
          <el-input
            v-model="inputContent"
            type="textarea"
            :rows="3"
            placeholder="输入您的消息... (Enter 发送)"
            resize="none"
            :disabled="streaming"
            @keydown.enter.exact.prevent="handleSend"
          />
          <div class="input-actions">
            <el-button v-if="streaming" type="danger" @click="cancelStream">停止生成</el-button>
            <el-button type="primary" :loading="sending" :disabled="streaming" @click="handleSend">发送</el-button>
          </div>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
.chat-page {
  display: flex;
  height: calc(100vh - 120px);
  background: #fff;
  border-radius: 4px;
  overflow: hidden;
}
.chat-left {
  width: 280px;
  border-right: 1px solid #e8e8e8;
  display: flex;
  flex-direction: column;
}
.conv-header {
  padding: 12px 16px;
  border-bottom: 1px solid #e8e8e8;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
}
.conv-list {
  flex: 1;
  overflow-y: auto;
}
.conv-item {
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background 0.2s;
}
.conv-item:hover {
  background: #f5f7fa;
}
.conv-item.active {
  background: #ecf5ff;
  border-left: 3px solid #409eff;
}
.conv-no {
  font-size: 14px;
  font-weight: 500;
}
.conv-time {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}
.chat-right {
  flex: 1;
  display: flex;
  flex-direction: column;
}
.chat-placeholder {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}
.chat-messages {
  flex: 1;
  padding: 16px 24px;
  overflow-y: auto;
}
.message-row {
  margin-bottom: 16px;
  display: flex;
}
.user-row {
  justify-content: flex-end;
}
.agent-row {
  justify-content: flex-start;
}
.message-bubble {
  max-width: 70%;
  padding: 12px 16px;
  border-radius: 8px;
  word-break: break-word;
}
.user-bubble {
  background: #409eff;
  color: #fff;
}
.agent-bubble {
  background: #f4f4f5;
  color: #303133;
}
.message-sender {
  font-size: 12px;
  margin-bottom: 4px;
  opacity: 0.7;
}
.message-content {
  font-size: 14px;
  line-height: 1.6;
}
.message-time {
  font-size: 11px;
  margin-top: 6px;
  opacity: 0.6;
}
.user-bubble .message-sender,
.user-bubble .message-time {
  color: rgba(255, 255, 255, 0.8);
}
.empty-hint {
  text-align: center;
  color: #999;
  margin-top: 40px;
}
.chat-input {
  padding: 12px 24px;
  border-top: 1px solid #e8e8e8;
}
.input-actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 8px;
}
</style>
