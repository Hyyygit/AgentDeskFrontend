<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { getDocList, deleteDoc, publishDoc, archiveDoc } from '@/api/knowledge'
import { ElMessage, ElMessageBox } from 'element-plus'
import type { KnowledgeDocVO, KnowledgeDocQueryParams } from '@/types'

const router = useRouter()
const loading = ref(false)
const list = ref<KnowledgeDocVO[]>([])
const total = ref(0)

const query = reactive<KnowledgeDocQueryParams>({
  pageNum: 1,
  pageSize: 10,
})

async function fetchList() {
  loading.value = true
  try {
    const res = await getDocList(query)
    list.value = res.data.data?.rows || []
    total.value = res.data.data?.total || 0
  } finally {
    loading.value = false
  }
}

function goNew() {
  router.push('/knowledge/docs/new')
}

function goEdit(id: number) {
  router.push(`/knowledge/docs/${id}/edit`)
}

function goDetail(id: number) {
  router.push(`/knowledge/docs/${id}`)
}

async function handlePublish(id: number) {
  try {
    await publishDoc(id)
    ElMessage.success('发布成功')
    fetchList()
  } catch { /* handled */ }
}

async function handleArchive(id: number) {
  try {
    await archiveDoc(id)
    ElMessage.success('归档成功')
    fetchList()
  } catch { /* handled */ }
}

async function handleDelete(id: number) {
  try {
    await ElMessageBox.confirm('确定删除该文档？', '提示', { type: 'warning' })
    await deleteDoc(id)
    ElMessage.success('删除成功')
    fetchList()
  } catch { /* handled */ }
}

function handleSearch() {
  query.pageNum = 1
  fetchList()
}

onMounted(fetchList)
</script>

<template>
  <div class="doc-page">
    <el-card class="filter-card">
      <el-form :model="query" inline>
        <el-form-item label="关键词">
          <el-input v-model="query.keyword" placeholder="搜索标题" clearable style="width: 200px" @keyup.enter="handleSearch" />
        </el-form-item>
        <el-form-item label="分类">
          <el-input v-model="query.category" placeholder="分类" clearable style="width: 160px" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部" clearable style="width: 130px">
            <el-option label="已发布" value="PUBLISHED" />
            <el-option label="已归档" value="ARCHIVED" />
            <el-option label="草稿" value="DRAFT" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button type="success" @click="goNew">新建文档</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="table-card">
      <el-table :data="list" v-loading="loading" stripe>
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="120" />
        <el-table-column prop="tags" label="标签" width="160" show-overflow-tooltip />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 'PUBLISHED' ? 'success' : row.status === 'ARCHIVED' ? 'info' : 'warning'">
              {{ row.status === 'PUBLISHED' ? '已发布' : row.status === 'ARCHIVED' ? '已归档' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="version" label="版本" width="70" />
        <el-table-column prop="createTime" label="创建时间" width="170" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link size="small" @click="goDetail(row.id)">查看</el-button>
            <el-button type="primary" link size="small" @click="goEdit(row.id)">编辑</el-button>
            <el-button v-if="row.status !== 'PUBLISHED'" type="success" link size="small" @click="handlePublish(row.id)">发布</el-button>
            <el-button v-if="row.status === 'PUBLISHED'" type="warning" link size="small" @click="handleArchive(row.id)">归档</el-button>
            <el-button type="danger" link size="small" @click="handleDelete(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="query.pageNum"
          v-model:page-size="query.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next"
          @current-change="(v: number) => { query.pageNum = v; fetchList() }"
          @size-change="(v: number) => { query.pageSize = v; query.pageNum = 1; fetchList() }"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.doc-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.pagination-wrapper {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>
