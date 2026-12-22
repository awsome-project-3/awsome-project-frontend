import type { ReactNode } from 'react'
import logo from '../../assets/awsome_logo.png'
import { SiteLayout } from '../../components/layout/SiteLayout'
import styles from './auth.module.css'

interface AuthPanelProps {
  /** 화면 이름. 로고 이미지의 대체 문구에 사용 */
  title: string
  /** 로고 아래 안내 문구 */
  lead: ReactNode
  children: ReactNode
}

/** 로그인·회원가입 화면이 함께 쓰는 가운데 정렬 틀 */
export function AuthPanel({ title, lead, children }: AuthPanelProps) {
  return (
    <SiteLayout>
      <main className={styles.page}>
        <div className={styles.panel}>
          <h1>
            <img className={styles.logo} src={logo} alt={`AWSome ${title}`} width={227} height={46} />
          </h1>
          <p className={styles.lead}>{lead}</p>
          {children}
        </div>
      </main>
    </SiteLayout>
  )
}
