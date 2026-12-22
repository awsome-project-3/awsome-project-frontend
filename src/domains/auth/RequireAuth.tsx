import type { ReactNode } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import styles from './auth.module.css'
import { useAuth } from './authContext'
import { homePath } from './homePath'
import type { UserRole } from './types'

interface RequireAuthProps {
  children: ReactNode
  /** 화면 진입 가능한 역할. API 권한 검사는 백엔드에서 수행 */
  roles?: UserRole[]
}

export function RequireAuth({ children, roles }: RequireAuthProps) {
  const { user } = useAuth()
  const location = useLocation()

  if (user === undefined) {
    return (
      <p className={styles.status} role="status">
        로그인 정보를 확인하고 있어요
      </p>
    )
  }
  if (user === null) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }
  if (roles && !roles.includes(user.role)) {
    return (
      <div className={styles.status}>
        <p>이 계정으로는 볼 수 없는 화면이에요.</p>
        <Link to={homePath(user.role)}>내 첫 화면으로 이동</Link>
      </div>
    )
  }
  return children
}
