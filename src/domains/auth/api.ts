import { apiRequest } from '../../api/client'
import type { CurrentUser, LoginRequest, LoginResponse, SignupRequest } from './types'

export function login(payload: LoginRequest): Promise<LoginResponse> {
  return apiRequest('/auth/login', { method: 'POST', body: payload, public: true })
}

/** 가입 응답에는 토큰이 없어 가입 후 login 호출 필요 */
export function signup(payload: SignupRequest): Promise<CurrentUser> {
  return apiRequest('/auth/signup', { method: 'POST', body: payload, public: true })
}

export function fetchMe(signal?: AbortSignal): Promise<CurrentUser> {
  return apiRequest('/auth/me', { signal })
}

export function logout(): Promise<void> {
  return apiRequest('/auth/logout', { method: 'POST' })
}
