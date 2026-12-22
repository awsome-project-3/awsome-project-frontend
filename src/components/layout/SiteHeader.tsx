import type { ReactNode } from 'react'
import { Link } from 'react-router'
import logo from '../../assets/awsome_logo.png'
import styles from './SiteHeader.module.css'
import layout from './SiteLayout.module.css'

interface SiteHeaderProps {
  /** 오른쪽 영역. 예: 로그인 버튼, 운영자 표시, 사용자 정보 */
  end?: ReactNode
}

/** 왼쪽 로고와 오른쪽 사용자 영역으로 구성한 공통 헤더. */
export function SiteHeader({ end }: SiteHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={`${layout.container} ${styles.inner}`}>
        <Link to="/">
          <img className={styles.logo} src={logo} alt="AWSome" width={158} height={32} />
        </Link>
        {end}
      </div>
    </header>
  )
}
