<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getDraftList, approveDraft, reviewDraft } from '@/api/knowledge'
import { ElMessage } from 'element-plus'
import type { KnowledgeDraftVO } from '@/types'

const router = useRouter()
const loading = ref(false)
const list = ref<KnowledgeDraftVO[]>([])
const reviewDialog = ref(false)
const currentDraft = ref<KnowledgeDraftVO | null>(null)
const reviewStatus = ref('')
const reviewComment = ref('')

async function fetchList() {
  loading.value = true
  try {
    const res = await getDraftList()
    list.value = res.data.data || []
  } finally {
    loading.value = false
  }
}

function goDetail(id: number) {
  router.push(`/knowledge/drafts/${id}`)
}

function openReview(draft: KnowledgeDraftVO) {
  currentDraft.value = draft
  reviewStatus.value = ''
  reviewComment.value = ''
  reviewDialog.value = true
}

async function confirmReview() {
  if (!currentDraft.value || !reviewStatus.value) return
  try {
    if (reviewStatus.value === 'APPROVED') {
      await approveDraft(currentDraft.value.id)
      ElMessage.success('审核通过并发布成功')
    } else {
      await reviewDraft(currentDraft.value.id, reviewStatus.value, reviewComment.value || undefined)
      ElMessage.success('审核完成')
    }
    reviewDialog.value = false
    fetchList()
  } catch { /* handled */ }
}

onMounted(fetchList)
</script>

<template>
  <div class="draft-page">
    <el-card>
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column prop="tags" label="标签" width="160" show-overflow-tooltip />
        <el-table-column label="置信度" width="100">
          <template #default="{ row }">{{ row.confidence ? (row.confidence * 100).toFixed(0) + '%' : '-' }}</template>
        </el-table-column>
        <el-table-column label="审核状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.reviewStatus === 'PENDING' ? 'warning' : row.reviewStatus === 'APPROVED' ? 'success' : 'danger'">
              {{ row.reviewStatus === 'PENDING' ? '待审核' : row.reviewStatus === 'APPROVED' ? '已通过' : '已驳回' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="170" />
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="goDetail(row.id)">查看</el-button>
            <el-button v-if="row.reviewStatus === 'PENDING'" type="success" link size="small" @click="openReview(row)">审核</el-button>
          </template>
        </el-table-column>
      </el-table>
      <el-empty v-if="list.length === 0 && !loading" description="暂无知识草稿" />
    </el-card>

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
