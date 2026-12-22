import { apiRequest } from '../../api/client'
import type { CurrentUser, LoginRequest, LoginResponse } from './types'

export function login(payload: LoginRequest): Promise<LoginResponse> {
  return apiRequest('/auth/login', { method: 'POST', body: payload, public: true })
}

export function fetchMe(signal?: AbortSignal): Promise<CurrentUser> {
  return apiRequest('/auth/me', { signal })
}

export function logout(): Promise<void> {
  return apiRequest('/auth/logout', { method: 'POST' })
}
