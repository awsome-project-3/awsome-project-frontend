import { Button } from '../../../../components/Button'
import styles from '../monitoring.module.css'
import type { MonitoringSummary } from '../types'
import { GrafanaButton } from './GrafanaButton'

interface SummaryBannerProps {
  summary: MonitoringSummary
  acknowledged: boolean
  onAcknowledge: () => void
}

export function SummaryBanner({ summary, acknowledged, onAcknowledge }: SummaryBannerProps) {
  return (
    <section className={styles.banner} data-status={summary.status} aria-label="현재 상태">
      <span className={styles.bannerIcon} aria-hidden="true">
        !
      </span>
      <div className={styles.bannerText}>
        <h2>{summary.title}</h2>
        <p>{summary.detail}</p>
      </div>
      <div className={styles.bannerActions}>
        <GrafanaButton variant="button" dashboard="awsome-service">
          그래프 보기
        </GrafanaButton>
        <Button variant="primary" disabled={acknowledged} onClick={onAcknowledge}>
          {acknowledged ? '확인함' : '확인 처리'}
        </Button>
      </div>
    </section>
  )
}
