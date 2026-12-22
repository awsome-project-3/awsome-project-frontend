// 백엔드 auth 도메인 요청·응답 형식 (app/domains/auth/schemas.py)

export type UserRole = 'STUDENT' | 'INSTRUCTOR' | 'ADMIN'

/** GET /api/auth/me 응답 */
export interface CurrentUser {
  id: number
  email: string
  nickname: string
  role: UserRole
}

export interface LoginRequest {
  email: string
  password: string
}

export interface LoginResponse {
  access_token: string
  token_type: 'bearer'
  expires_in: number
}

/** POST /api/auth/signup 요청. 관리자는 운영자가 사전 등록 */
export interface SignupRequest {
  email: string
  nickname: string
  password: string
  role: Exclude<UserRole, 'ADMIN'>
}
