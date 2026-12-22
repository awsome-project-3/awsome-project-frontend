import { createContext, useContext } from 'react'
import type { CurrentUser, LoginRequest } from './types'

export interface AuthState {
  /** 로그인한 사용자. 확인 전이면 undefined, 비로그인이면 null */
  user: CurrentUser | null | undefined
  login: (payload: LoginRequest) => Promise<CurrentUser>
  logout: () => Promise<void>
}

export const AuthContext = createContext<AuthState | null>(null)

/** 로그인·로그아웃과 로그인 확인 상태. 화면에 쓰는 사용자 정보는 useCurrentUser 사용 */
export function useAuth(): AuthState {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth는 AuthProvider 안에서만 사용')
  return value
}
