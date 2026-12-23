import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import styles from './auth.module.css'
import { useAuth } from './authContext'
import { homePath } from './homePath'
import type { UserRole } from './types'

interface RequireAuthProps {
  children: ReactNode
  /** 화면 진입 가능한 역할. 다른 역할은 자기 첫 화면으로 이동. API 권한 검사는 백엔드에서 수행 */
  roles?: UserRole[]
}

export function RequireAuth({ children, roles }: RequireAuthProps) {
  const { user, loggedOut } = useAuth()
  const location = useLocation()

  if (user === undefined) {
    return (
      <p className={styles.status} role="status">
        로그인 정보를 확인하고 있어요
      </p>
    )
  }
  if (user === null) {
    // 로그인이 만료됐거나 로그인 전에 들어온 경우에만 보던 화면 기억
    return <Navigate to="/login" replace state={loggedOut ? null : { from: location.pathname }} />
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to={homePath(user.role)} replace />
  }
  return children
}
