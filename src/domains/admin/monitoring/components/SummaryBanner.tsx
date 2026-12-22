import { Button } from '../../../../components/Button'
import { ExternalLink } from '../../../../components/ExternalLink'
import { EXTERNAL_LINKS } from '../externalLinks'
import styles from '../monitoring.module.css'
import type { MonitoringSummary } from '../types'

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
        <ExternalLink variant="button" href={EXTERNAL_LINKS.cloudwatch}>
          관련 로그
        </ExternalLink>
        <Button variant="primary" disabled={acknowledged} onClick={onAcknowledge}>
          {acknowledged ? '확인함' : '확인 처리'}
        </Button>
      </div>
    </section>
  )
}
