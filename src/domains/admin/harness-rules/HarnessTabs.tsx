import { NavLink } from 'react-router'
import styles from './harnessRules.module.css'

const TABS = [
  { path: '/admin/harness-rules', label: '하네스 규칙' },
  { path: '/admin/harness-events', label: '하네스 차단 기록' },
]

/** 하네스 화면의 제목 겸 탭 */
export function HarnessTabs({ current }: { current: string }) {
  return (
    <>
      <h1 className={styles.srOnly}>{current}</h1>
      <nav className={styles.tabs} aria-label="하네스 화면">
        {TABS.map(({ path, label }) => (
          <NavLink key={path} to={path}>
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  )
}
