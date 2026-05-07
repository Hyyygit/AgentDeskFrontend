<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { createDoc } from '@/api/knowledge'

const router = useRouter()
const formRef = ref()
const loading = ref(false)

const form = reactive({
  title: '',
  category: '',
  tags: '',
  content: '',
  summary: '',
  sourceType: 'MANUAL',
})

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  category: [{ required: true, message: '请输入分类', trigger: 'blur' }],
  content: [{ required: true, message: '请输入正文', trigger: 'blur' }],
}

async function submit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  loading.value = true
  try {
    await createDoc({ ...form })
    ElMessage.success('创建成功')
    router.push('/knowledge/docs')
  } catch {
    // handled
  } finally {
    loading.value = false
  }
}

function goBack() {
  router.push('/knowledge/docs')
}
</script>

<template>
  <div class="doc-form">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>新建知识文档</span>
          <el-button @click="goBack">返回</el-button>
        </div>
      </template>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="文档标题" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-input v-model="form.category" placeholder="如：账号问题、网络故障" />
        </el-form-item>
        <el-form-item label="标签">
          <el-input v-model="form.tags" placeholder="逗号分隔，如：OA,账号,密码" />
        </el-form-item>
        <el-form-item label="摘要">
          <el-input v-model="form.summary" type="textarea" :rows="2" placeholder="文档摘要" />
        </el-form-item>
        <el-form-item label="来源">
          <el-select v-model="form.sourceType">
            <el-option label="手动录入" value="MANUAL" />
            <el-option label="AI生成" value="AI_GENERATED" />
            <el-option label="工单沉淀" value="TICKET" />
          </el-select>
        </el-form-item>
        <el-form-item label="正文" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="12" placeholder="Markdown 格式正文" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="submit">保存</el-button>
          <el-button @click="goBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
