import { defineStore } from 'pinia'
import { ref } from 'vue'
import { login as loginApi, register as registerApi } from '@/api/auth'
import { getProfile } from '@/api/user'
import { setToken, setRefreshToken, removeToken, setUserInfo, getUserInfo, clearAuth } from '@/api/request'
import type { UserDTO, LoginRequest, RegisterRequest } from '@/types'
import router from '@/router'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<UserDTO | null>(getUserInfo<UserDTO>())
  const isLoggedIn = ref(!!user.value)

  async function login(data: LoginRequest) {
    const res = await loginApi(data)
    const { accessToken, refreshToken, user: userData } = res.data.data
    setToken(accessToken)
    setRefreshToken(refreshToken)
    setUserInfo(userData)
    user.value = userData
    isLoggedIn.value = true
  }

  async function register(data: RegisterRequest) {
    await registerApi(data)
  }

  async function fetchProfile() {
    try {
      const res = await getProfile()
      user.value = res.data.data as unknown as UserDTO
      setUserInfo(user.value)
    } catch {
      // ignore
    }
  }

  function logout() {
    clearAuth()
    user.value = null
    isLoggedIn.value = false
    router.push('/login')
  }

  return { user, isLoggedIn, login, register, fetchProfile, logout }
})
