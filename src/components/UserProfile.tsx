import { Link } from 'react-router'
import styles from './UserProfile.module.css'

interface UserProfileProps {
  name: string
  /** 이름 앞에 붙는 역할. 예: 관리자, 강사 */
  roleLabel?: string
  /** 마이페이지 등 이동할 주소. 없으면 링크 없이 표시. */
  href?: string
}

/** 헤더의 사용자 정보. 모든 역할이 함께 사용. */
export function UserProfile({ name, roleLabel, href }: UserProfileProps) {
  const content = (
    <>
      <span className={styles.text}>
        {roleLabel && <span className={styles.role}>{roleLabel}</span>}
        <span className={styles.name}>{name}</span>
      </span>
      <span className={styles.avatar} aria-hidden="true">
        {/* 아이콘 출처: Lucide (ISC License, https://lucide.dev) */}
        <svg viewBox="0 0 24 24">
          <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      </span>
    </>
  )

  return href ? (
    <Link className={styles.profile} to={href}>
      {content}
    </Link>
  ) : (
    <div className={styles.profile}>{content}</div>
  )
}
