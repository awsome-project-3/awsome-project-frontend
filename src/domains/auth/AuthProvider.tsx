import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { AUTH_EXPIRED_EVENT, clearAccessToken, getAccessToken, setAccessToken } from '../../api/token'
import * as authApi from './api'
import { AuthContext, type AuthState } from './authContext'
import type { CurrentUser, LoginRequest } from './types'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null | undefined>(() => (getAccessToken() ? undefined : null))
  const [loggedOut, setLoggedOut] = useState(false)

  // 새로고침 시 남은 토큰으로 내 정보 복원
  useEffect(() => {
    if (!getAccessToken()) return
    const controller = new AbortController()
    authApi
      .fetchMe(controller.signal)
      .then(setUser)
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === 'AbortError') return
        clearAccessToken()
        setUser(null)
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const onExpired = () => setUser(null)
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired)
  }, [])

  const login = useCallback(async (payload: LoginRequest) => {
    const { access_token } = await authApi.login(payload)
    setAccessToken(access_token)
    const me = await authApi.fetchMe()
    setUser(me)
    setLoggedOut(false)
    return me
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      clearAccessToken()
      setUser(null)
      setLoggedOut(true)
    }
  }, [])

  const value = useMemo<AuthState>(() => ({ user, loggedOut, login, logout }), [user, loggedOut, login, logout])
  return <AuthContext value={value}>{children}</AuthContext>
}
