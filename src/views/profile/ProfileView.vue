<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { useAuthStore } from '@/stores/auth'
import { updateProfile, changePassword } from '@/api/user'

const authStore = useAuthStore()

const profileForm = reactive({
  realName: '',
  email: '',
  phone: '',
  department: '',
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: '',
})

const profileLoading = ref(false)
const passwordLoading = ref(false)

onMounted(() => {
  const user = authStore.user
  if (user) {
    profileForm.realName = user.realName || ''
    profileForm.email = user.email || ''
    profileForm.phone = (user as unknown as Record<string, string>).phone || user.phone || ''
    profileForm.department = user.department || ''
  }
})

async function handleUpdateProfile() {
  profileLoading.value = true
  try {
    await updateProfile({
      id: authStore.user?.id,
      realName: profileForm.realName,
      email: profileForm.email,
      department: profileForm.department,
    })
    ElMessage.success('更新成功')
    authStore.fetchProfile()
  } finally {
    profileLoading.value = false
  }
}

async function handleChangePassword() {
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    ElMessage.warning('两次密码不一致')
    return
  }
  passwordLoading.value = true
  try {
    await changePassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword,
    })
    ElMessage.success('密码修改成功')
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
  } finally {
    passwordLoading.value = false
  }
}
</script>

<template>
  <div class="profile-page">
    <el-row :gutter="16">
      <el-col :span="12">
        <el-card>
          <template #header><span>基本信息</span></template>
          <el-descriptions :column="1" border direction="vertical">
            <el-descriptions-item label="用户名">{{ authStore.user?.userName }}</el-descriptions-item>
            <el-descriptions-item label="用户编号">{{ authStore.user?.userNo }}</el-descriptions-item>
            <el-descriptions-item label="角色">{{ authStore.user?.roleCode }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header><span>编辑资料</span></template>
          <el-form label-width="80px">
            <el-form-item label="真实姓名">
              <el-input v-model="profileForm.realName" />
            </el-form-item>
            <el-form-item label="邮箱">
              <el-input v-model="profileForm.email" />
            </el-form-item>
            <el-form-item label="手机号">
              <el-input v-model="profileForm.phone" />
            </el-form-item>
            <el-form-item label="部门">
              <el-input v-model="profileForm.department" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="profileLoading" @click="handleUpdateProfile">保存修改</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="password-card">
      <template #header><span>修改密码</span></template>
      <el-form label-width="100px" style="max-width: 400px">
        <el-form-item label="旧密码">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="passwordForm.newPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="确认新密码">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="passwordLoading" @click="handleChangePassword">修改密码</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.profile-page {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.password-card {
  max-width: 600px;
}
</style>
