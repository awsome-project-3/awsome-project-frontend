import type { ReactNode } from 'react'
import { NavLink } from 'react-router'
import { Button } from '../../../components/Button'
import { CourseIcon } from '../../../components/CourseIcon'
import { SiteLayout } from '../../../components/layout/SiteLayout'
import { UserProfile } from '../../../components/UserProfile'
import { useAuth } from '../../auth/authContext'
import { useCurrentUser } from '../../auth/useCurrentUser'
import styles from './StudyLayout.module.css'
import { StudySidebar } from './StudySidebar'
import type { StudyMenuKey } from './studyMenu'

interface StudyLayoutProps {
  /** 왼쪽 학습자 메뉴에서 강조할 메뉴. 생략하면 메뉴 없이 본문만 표시(학습 진행, 강의 전체 조회) */
  activeMenu?: StudyMenuKey
  children: ReactNode
}

/** 학습자 화면 공통 틀. 서비스 공통 헤더에 강의 메뉴, 사용자 정보·로그아웃과 왼쪽 메뉴를 추가. */
export function StudyLayout({ activeMenu, children }: StudyLayoutProps) {
  const user = useCurrentUser()
  const { logout } = useAuth()

  return (
    <SiteLayout
      width="wide"
      logoTo="/courses"
      headerMenu={
        <nav aria-label="주요 메뉴">
          <NavLink to="/courses" className={styles.headerLink}>
            <CourseIcon />
            강의
          </NavLink>
        </nav>
      }
      headerEnd={
        <div className={styles.headerEnd}>
          <UserProfile name={user.nickname} href="/home" />
          <Button onClick={() => void logout()}>로그아웃</Button>
        </div>
      }
    >
      {activeMenu ? (
        <div className={styles.body}>
          <StudySidebar activeMenu={activeMenu} />
          <main>{children}</main>
        </div>
      ) : (
        <main className={styles.full}>{children}</main>
      )}
    </SiteLayout>
  )
}
