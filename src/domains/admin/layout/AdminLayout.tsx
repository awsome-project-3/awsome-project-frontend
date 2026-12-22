import type { ReactNode } from 'react'
import { SiteLayout } from '../../../components/layout/SiteLayout'
import { UserProfile } from '../../../components/UserProfile'
import { useCurrentUser } from '../../auth/useCurrentUser'
import styles from './AdminLayout.module.css'
import { AdminSidebar } from './AdminSidebar'
import type { AdminMenuKey } from './adminMenu'

interface AdminLayoutProps {
  activeMenu: AdminMenuKey
  children: ReactNode
}

/** 관리자 화면 공통 틀. 서비스 공통 헤더에 운영자 표시와 왼쪽 메뉴를 추가. */
export function AdminLayout({ activeMenu, children }: AdminLayoutProps) {
  const user = useCurrentUser()

  return (
    <SiteLayout
      width="wide"
      headerEnd={
        <div className={styles.headerEnd}>
          <span className={styles.modeChip}>운영자 모드</span>
          <UserProfile name={user.display_name} roleLabel="관리자" />
        </div>
      }
    >
      <div className={styles.body}>
        <AdminSidebar activeMenu={activeMenu} />
        <main>{children}</main>
      </div>
    </SiteLayout>
  )
}
