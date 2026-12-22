import type { ReactNode } from 'react'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'
import styles from './SiteLayout.module.css'

interface SiteLayoutProps {
  /** 헤더 오른쪽 영역. 역할마다 다른 내용 전달. */
  headerEnd?: ReactNode
  /** 왼쪽 메뉴가 있는 화면은 wide 사용. */
  width?: 'default' | 'wide'
  children: ReactNode
}

/** 서비스 전체 공통 틀. 헤더와 푸터 사이의 본문은 children으로 전달. */
export function SiteLayout({ headerEnd, width = 'default', children }: SiteLayoutProps) {
  return (
    <div className={`${styles.page} ${styles[width]}`}>
      <SiteHeader end={headerEnd} />
      <div className={`${styles.container} ${styles.body}`}>{children}</div>
      <SiteFooter />
    </div>
  )
}
