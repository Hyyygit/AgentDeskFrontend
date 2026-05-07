import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import type { AjaxResult } from '@/types'

const TOKEN_KEY = 'access_token'
const REFRESH_KEY = 'refresh_token'
const USER_KEY = 'user_info'

const request = axios.create({
  baseURL: '/api',
  timeout: 30000,
})

let isRefreshing = false
let refreshSubscribers: ((token: string) => void)[] = []

function onRefreshed(token: string) {
  refreshSubscribers.forEach((cb) => cb(token))
  refreshSubscribers = []
}

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function setRefreshToken(token: string) {
  localStorage.setItem(REFRESH_KEY, token)
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_KEY)
}

export function removeToken() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
}

export function setUserInfo(user: unknown) {
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}

export function getUserInfo<T = unknown>(): T | null {
  const raw = localStorage.getItem(USER_KEY)
  if (!raw) return null
  try {
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function clearAuth() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(REFRESH_KEY)
  localStorage.removeItem(USER_KEY)
}

// Request interceptor: attach token
request.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getToken()
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Response interceptor: handle 401 and data unwrap
request.interceptors.response.use(
  (response) => {
    const res = response.data as AjaxResult
    if (res.code === 200) {
      return response
    }
    ElMessage.error(res.message || '请求失败')
    return Promise.reject(new Error(res.message || '请求失败'))
  },
  async (error: AxiosError<AjaxResult>) => {
    const status = error.response?.status

    if (status === 401) {
      const refreshToken = getRefreshToken()
      if (refreshToken && !isRefreshing) {
        isRefreshing = true
        try {
          const res = await axios.post('/api/user/refresh', { refreshToken })
          const data = (res.data as AjaxResult<{ accessToken: string; refreshToken: string }>).data
          setToken(data.accessToken)
          setRefreshToken(data.refreshToken)
          isRefreshing = false
          onRefreshed(data.accessToken)

          // Retry original request
          const config = error.config!
          config.headers.Authorization = `Bearer ${data.accessToken}`
          return request(config)
        } catch {
          isRefreshing = false
          refreshSubscribers = []
          clearAuth()
          window.location.href = '/login'
          return Promise.reject(error)
        }
      } else if (isRefreshing) {
        // Queue the request
        return new Promise((resolve) => {
          refreshSubscribers.push((token: string) => {
            const config = error.config!
            config.headers.Authorization = `Bearer ${token}`
            resolve(request(config))
          })
        })
      } else {
        clearAuth()
        window.location.href = '/login'
        return Promise.reject(error)
      }
    }

    const msg = error.response?.data?.message || error.message || '网络错误'
    ElMessage.error(msg)
    return Promise.reject(error)
  },
)

export default request
