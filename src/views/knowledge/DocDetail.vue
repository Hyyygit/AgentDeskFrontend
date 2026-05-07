<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getDocDetail, publishDoc, archiveDoc, deleteDoc } from '@/api/knowledge'
import { ElMessage, ElMessageBox } from 'element-plus'
import { renderMarkdown } from '@/utils/markdown'
import type { KnowledgeDocVO } from '@/types'

const route = useRoute()
const router = useRouter()
const docId = Number(route.params.id)

const doc = ref<KnowledgeDocVO | null>(null)
const loading = ref(false)

async function fetchDoc() {
  loading.value = true
  try {
    const res = await getDocDetail(docId)
    doc.value = res.data.data
  } finally {
    loading.value = false
  }
}

async function handlePublish() {
  try {
    await publishDoc(docId)
    ElMessage.success('发布成功')
    fetchDoc()
  } catch { /* handled */ }
}

async function handleArchive() {
  try {
    await archiveDoc(docId)
    ElMessage.success('归档成功')
    fetchDoc()
  } catch { /* handled */ }
}

async function handleDelete() {
  try {
    await ElMessageBox.confirm('确定删除？', '提示', { type: 'warning' })
    await deleteDoc(docId)
    ElMessage.success('删除成功')
    router.push('/knowledge/docs')
  } catch { /* handled */ }
}

onMounted(fetchDoc)
</script>

<template>
  <div class="doc-detail" v-loading="loading">
    <template v-if="doc">
      <el-card>
        <template #header>
          <div class="card-header">
            <span>{{ doc.title }}</span>
            <div>
              <el-tag :type="doc.status === 'PUBLISHED' ? 'success' : 'info'">
                {{ doc.status === 'PUBLISHED' ? '已发布' : doc.status === 'ARCHIVED' ? '已归档' : '草稿' }}
              </el-tag>
            </div>
          </div>
        </template>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="分类">{{ doc.category }}</el-descriptions-item>
          <el-descriptions-item label="版本">v{{ doc.version }}</el-descriptions-item>
          <el-descriptions-item label="标签">{{ doc.tags || '-' }}</el-descriptions-item>
          <el-descriptions-item label="来源">{{ doc.sourceType }}</el-descriptions-item>
          <el-descriptions-item label="摘要" :span="2">{{ doc.summary || '无' }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ doc.createTime }}</el-descriptions-item>
          <el-descriptions-item label="更新时间">{{ doc.updateTime }}</el-descriptions-item>
        </el-descriptions>
      </el-card>
      <el-card class="content-card">
        <template #header><span>正文</span></template>
        <div class="markdown-body" v-html="renderMarkdown(doc.content)"></div>
      </el-card>
      <div class="actions">
        <el-button @click="router.push(`/knowledge/docs/${docId}/edit`)">编辑</el-button>
        <el-button v-if="doc.status !== 'PUBLISHED'" type="success" @click="handlePublish">发布</el-button>
        <el-button v-if="doc.status === 'PUBLISHED'" type="warning" @click="handleArchive">归档</el-button>
        <el-button type="danger" @click="handleDelete">删除</el-button>
      </div>
    </template>
  </div>
</template>

<style scoped>
.doc-detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 500;
  font-size: 18px;
}
.actions {
  display: flex;
  gap: 8px;
}
.markdown-body {
  line-height: 1.8;
  font-size: 15px;
}
</style>
