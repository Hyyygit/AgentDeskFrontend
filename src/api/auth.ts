import request from './request'
import type { AjaxResult, LoginRequest, LoginResponse, RegisterRequest } from '@/types'

export function login(data: LoginRequest) {
  return request.post<AjaxResult<LoginResponse>>('/user/login', data)
}

export function register(data: RegisterRequest) {
  return request.post<AjaxResult<string>>('/user/register', data)
}

export function refreshToken(refreshToken: string) {
  return request.post<AjaxResult<LoginResponse>>('/user/refresh', { refreshToken })
}
