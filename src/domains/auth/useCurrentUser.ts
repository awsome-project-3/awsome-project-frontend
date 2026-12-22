import { useAuth } from './authContext'
import type { CurrentUser } from './types'

/** 현재 로그인한 사용자. RequireAuth로 감싼 화면에서만 사용. */
export function useCurrentUser(): CurrentUser {
  const { user } = useAuth()
  if (!user) throw new Error('useCurrentUser는 RequireAuth 안에서만 사용')
  return user
}
