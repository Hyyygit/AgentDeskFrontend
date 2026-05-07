<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getDraftDetail, approveDraft, reviewDraft } from '@/api/knowledge'
import { ElMessage } from 'element-plus'
import { renderMarkdown } from '@/utils/markdown'
import type { KnowledgeDraftVO } from '@/types'

const route = useRoute()
const router = useRouter()
const draftId = Number(route.params.id)

const draft = ref<KnowledgeDraftVO | null>(null)
const loading = ref(false)

const reviewDialog = ref(false)
const reviewStatus = ref('')
const reviewComment = ref('')

async function fetchDraft() {
  loading.value = true
  try {
    const res = await getDraftDetail(draftId)
    draft.value = res.data.data
  } finally {
    loading.value = false
  }
}

async function confirmReview() {
  if (!reviewStatus.value) return
  try {
    if (reviewStatus.value === 'APPROVED') {
      await approveDraft(draftId)
      ElMessage.success('审核通过并发布成功')
    } else {
      await reviewDraft(draftId, reviewStatus.value, reviewComment.value || undefined)
      ElMessage.success('审核完成')
    }
    reviewDialog.value = false
    fetchDraft()
  } catch { /* handled */ }
}

onMounted(fetchDraft)
</script>

<template>
  <div class="draft-detail" v-loading="loading">
    <template v-if="draft">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>{{ draft.title }}</span>
            <div class="header-actions">
              <el-tag :type="draft.reviewStatus === 'PENDING' ? 'warning' : draft.reviewStatus === 'APPROVED' ? 'success' : 'danger'">
                {{ draft.reviewStatus === 'PENDING' ? '待审核' : draft.reviewStatus === 'APPROVED' ? '已通过' : '已驳回' }}
              </el-tag>
              <el-button v-if="draft.reviewStatus === 'PENDING'" type="primary" @click="reviewDialog = true">审核</el-button>
              <el-button @click="router.push('/knowledge/drafts')">返回</el-button>
            </div>
          </div>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="分类">{{ draft.category }}</el-descriptions-item>
          <el-descriptions-item label="标签">{{ draft.tags || '-' }}</el-descriptions-item>
          <el-descriptions-item label="置信度">
            {{ draft.confidence ? (draft.confidence * 100).toFixed(0) + '%' : '-' }}
          </el-descriptions-item>
          <el-descriptions-item label="来源工单">
            {{ draft.sourceTicketId || '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="审核意见" :span="2">
            {{ draft.reviewComment || '无' }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ draft.createTime }}</el-descriptions-item>
        </el-descriptions>
      </el-card>
      <el-card class="content-card">
        <template #header><span>正文</span></template>
        <div class="markdown-body" v-html="renderMarkdown(draft.content)"></div>
      </el-card>
    </template>

    <el-dialog v-model="reviewDialog" title="审核草稿" width="450px">
      <el-form label-width="80px">
        <el-form-item label="审核结果">
          <el-radio-group v-model="reviewStatus">
            <el-radio value="APPROVED">通过</el-radio>
            <el-radio value="REJECTED">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="审核意见">
          <el-input v-model="reviewComment" type="textarea" :rows="3" placeholder="可选" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reviewDialog = false">取消</el-button>
        <el-button type="primary" @click="confirmReview">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.draft-detail {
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
  align-items: center;
}
.markdown-body {
  line-height: 1.8;
  font-size: 15px;
}
</style>
