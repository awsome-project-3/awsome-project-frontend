import styles from './StatusBadge.module.css'

export type StatusTone = 'success' | 'warning' | 'caution' | 'error' | 'neutral'

interface StatusBadgeProps {
  tone: StatusTone
  label: string
  /** 범례처럼 색점만 강조하고 글자는 보조 색으로 둘 때 사용. */
  muted?: boolean
}

export function StatusBadge({ tone, label, muted = false }: StatusBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[tone]} ${muted ? styles.muted : ''}`}>
      <span className={styles.dot} aria-hidden="true" />
      <span className={styles.label}>{label}</span>
    </span>
  )
}
