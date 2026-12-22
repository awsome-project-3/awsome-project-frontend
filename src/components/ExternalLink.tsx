import type { ReactNode } from 'react'
import styles from './ExternalLink.module.css'

interface ExternalLinkProps {
  href?: string
  variant?: 'text' | 'button'
  children: ReactNode
}

/** 새 탭으로 여는 외부 도구 링크. 주소가 설정되지 않으면 비활성 상태로 표시. */
export function ExternalLink({ href, variant = 'text', children }: ExternalLinkProps) {
  const className = `${styles.link} ${styles[variant]}`
  const content = (
    <>
      {children} <span aria-hidden="true">↗</span>
    </>
  )

  if (!href) {
    return (
      <span className={`${className} ${styles.disabled}`} title="연결 주소가 아직 설정되지 않았어요">
        {content}
      </span>
    )
  }

  return (
    <a className={className} href={href} target="_blank" rel="noreferrer">
      {content}
    </a>
  )
}
