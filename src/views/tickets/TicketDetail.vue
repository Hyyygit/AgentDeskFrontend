<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import {
  getTicketDetail,
  updateTicketStatus,
  assignTicket,
  updateTicketPriority,
  addTicketComment,
  getTicketTimeline,
} from '@/api/ticket'
import { TICKET_STATUS, TICKET_CATEGORY, TICKET_PRIORITY, TICKET_ACTION_TYPE, OPERATOR_TYPE, getTicketStatusTag } from '@/utils/constants'
import type { TicketVO, TicketActionLogVO } from '@/types'

const route = useRoute()
const ticketId = Number(route.params.id)

const ticket = ref<TicketVO | null>(null)
const timeline = ref<TicketActionLogVO[]>([])
const loading = ref(false)

const statusDialog = ref(false)
const selectedStatus = ref(0)
const statusRemark = ref('')

const assignDialog = ref(false)
const assignUserId = ref<number | undefined>()
const assignGroup = ref('')

const priorityDialog = ref(false)
const selectedPriority = ref(0)

const commentDialog = ref(false)
const commentText = ref('')

const availableStatusTransitions: Record<number, number[]> = {
  1: [2],
  2: [3],
  3: [4],
  4: [5, 6],
  5: [6],
  6: [7],
}

async function fetchData() {
  loading.value = true
  try {
    const [tRes, tlRes] = await Promise.all([getTicketDetail(ticketId), getTicketTimeline(ticketId)])
    ticket.value = tRes.data.data
    timeline.value = tlRes.data.data || []
  } finally {
    loading.value = false
  }
}

function openStatusDialog() {
  selectedStatus.value = 0
  statusRemark.value = ''
  statusDialog.value = true
}

async function confirmStatus() {
  if (!selectedStatus.value) return
  try {
    await updateTicketStatus(ticketId, selectedStatus.value, statusRemark.value || undefined)
    ElMessage.success('状态更新成功')
    statusDialog.value = false
    fetchData()
  } catch { /* handled */ }
}

async function confirmAssign() {
  try {
    await assignTicket(ticketId, assignUserId.value, assignGroup.value || undefined)
    ElMessage.success('指派成功')
    assignDialog.value = false
    fetchData()
  } catch { /* handled */ }
}

async function confirmPriority() {
  if (!selectedPriority.value) return
  try {
    await updateTicketPriority(ticketId, selectedPriority.value)
    ElMessage.success('优先级更新成功')
    priorityDialog.value = false
    fetchData()
  } catch { /* handled */ }
}

async function confirmComment() {
  if (!commentText.value.trim()) return
  try {
    await addTicketComment(ticketId, commentText.value)
    ElMessage.success('评论成功')
    commentText.value = ''
    commentDialog.value = false
    fetchData()
  } catch { /* handled */ }
}

onMounted(fetchData)
</script>

<template>
  <div class="ticket-detail" v-loading="loading">
    <template v-if="ticket">
      <el-card class="info-card">
        <template #header>
          <div class="card-header">
            <span>工单详情 - {{ ticket.ticketNo }}</span>
            <div class="header-actions">
              <el-button @click="openStatusDialog">变更状态</el-button>
              <el-button @click="assignDialog = true">指派</el-button>
              <el-button @click="priorityDialog = true">优先级</el-button>
              <el-button @click="commentDialog = true">评论</el-button>
            </div>
          </div>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="工单编号">{{ ticket.ticketNo }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getTicketStatusTag(ticket.status)">{{ TICKET_STATUS[ticket.status] || '-' }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="分类">{{ TICKET_CATEGORY[ticket.ticketCategory] || '-' }}</el-descriptions-item>
          <el-descriptions-item label="优先级">
            <span :style="{ color: ticket.priority === 1 ? '#F56C6C' : ticket.priority === 2 ? '#E6A23C' : '#409EFF' }">
              {{ TICKET_PRIORITY[ticket.priority] || '-' }}
            </span>
          </el-descriptions-item>
          <el-descriptions-item label="摘要" :span="2">{{ ticket.summary }}</el-descriptions-item>
          <el-descriptions-item label="详细描述" :span="2">{{ ticket.description || '无' }}</el-descriptions-item>
          <el-descriptions-item label="来源">{{ ticket.source }}</el-descriptions-item>
          <el-descriptions-item label="指派人">{{ ticket.assignedUserId || '未指派' }}</el-descriptions-item>
          <el-descriptions-item label="指派组">{{ ticket.assignedGroup || '未指派' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ ticket.createTime }}</el-descriptions-item>
          <el-descriptions-item label="解决时间">{{ ticket.resolvedTime || '-' }}</el-descriptions-item>
          <el-descriptions-item label="关闭时间">{{ ticket.closedTime || '-' }}</el-descriptions-item>
        </el-descriptions>
      </el-card>

      <el-card class="timeline-card">
        <template #header><span>操作时间线</span></template>
        <el-timeline>
          <el-timeline-item
            v-for="item in timeline"
            :key="item.id"
            :timestamp="item.createTime"
            placement="top"
          >
            <el-card shadow="hover">
              <p><strong>动作：</strong>{{ TICKET_ACTION_TYPE[item.actionType] || item.actionType }}</p>
              <p><strong>操作者：</strong>{{ OPERATOR_TYPE[item.operatorType] || '未知' }} (ID: {{ item.operatorId }})</p>
              <p v-if="item.actionDetail"><strong>详情：</strong>{{ item.actionDetail }}</p>
            </el-card>
          </el-timeline-item>
          <el-empty v-if="timeline.length === 0" description="暂无操作记录" />
        </el-timeline>
      </el-card>
    </template>

    <!-- Status Dialog -->
    <el-dialog v-model="statusDialog" title="变更工单状态" width="420px">
      <el-form label-width="80px">
        <el-form-item label="新状态">
          <el-select v-model="selectedStatus" placeholder="请选择" style="width: 100%">
            <el-option
              v-for="(label, val) in TICKET_STATUS"
              :key="val"
              :label="label"
              :value="Number(val)"
              :disabled="ticket && availableStatusTransitions[ticket.status]?.includes(Number(val)) ? false : true"
            />
          </el-select>
          <div v-if="ticket" class="hint">
            允许变更: {{ (availableStatusTransitions[ticket.status] || []).map(s => TICKET_STATUS[s]).join('、') }}
          </div>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="statusRemark" type="textarea" placeholder="可选备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="statusDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmStatus">确认</el-button>
      </template>
    </el-dialog>

    <!-- Assign Dialog -->
    <el-dialog v-model="assignDialog" title="指派工单" width="420px">
      <el-form label-width="80px">
        <el-form-item label="处理人ID">
          <el-input-number v-model="assignUserId" :min="1" placeholder="用户ID" style="width: 100%" />
        </el-form-item>
        <el-form-item label="处理组">
          <el-input v-model="assignGroup" placeholder="组名" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmAssign">确认</el-button>
      </template>
    </el-dialog>

    <!-- Priority Dialog -->
    <el-dialog v-model="priorityDialog" title="修改优先级" width="380px">
      <el-form label-width="80px">
        <el-form-item label="优先级">
          <el-select v-model="selectedPriority" style="width: 100%">
            <el-option v-for="(label, val) in TICKET_PRIORITY" :key="val" :label="label" :value="Number(val)" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="priorityDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmPriority">确认</el-button>
      </template>
    </el-dialog>

    <!-- Comment Dialog -->
    <el-dialog v-model="commentDialog" title="添加评论" width="420px">
      <el-input v-model="commentText" type="textarea" :rows="4" placeholder="输入评论内容" />
      <template #footer>
        <el-button @click="commentDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmComment">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.ticket-detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.header-actions {
  display: flex;
  gap: 8px;
}
.timeline-card {
  margin-bottom: 0;
}
.hint {
  font-size: 12px;
  color: #999;
  margin-top: 4px;
}
</style>
