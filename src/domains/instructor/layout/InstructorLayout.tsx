import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { Button } from '../../../components/Button'
import { SiteLayout } from '../../../components/layout/SiteLayout'
import { UserProfile } from '../../../components/UserProfile'
import { useAuth } from '../../auth/authContext'
import { homePath } from '../../auth/homePath'
import { useCurrentUser } from '../../auth/useCurrentUser'
import styles from './InstructorLayout.module.css'

/** 구현된 화면만 표시 */
const MENU = [
  { path: '/instructor', label: '홈' },
  { path: '/instructor/appeals', label: '이의신청 내역' },
]

/** 강사 화면 공통 틀. 서비스 공통 헤더에 운영자 표시와 왼쪽 메뉴를 추가 */
export function InstructorLayout({ children }: { children: ReactNode }) {
  const user = useCurrentUser()
  const { logout } = useAuth()

  return (
    <SiteLayout
      width="wide"
      headerEnd={
        <div className={styles.headerEnd}>
          <span className={styles.modeChip}>운영자 모드</span>
          <UserProfile name={user.nickname} roleLabel="강사" href={homePath(user.role)} />
          <Button onClick={() => void logout()}>로그아웃</Button>
        </div>
      }
    >
      <div className={styles.body}>
        <nav aria-label="강사 메뉴">
          <ul className={styles.menu}>
            {MENU.map(({ path, label }) => (
              <li key={path}>
                <NavLink to={path} end>
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <main>{children}</main>
      </div>
    </SiteLayout>
  )
}
