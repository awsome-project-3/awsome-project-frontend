import { Button } from '../../../../components/Button'
import { ExternalLink } from '../../../../components/ExternalLink'
import { SegmentedControl } from '../../../../components/SegmentedControl'
import { EXTERNAL_LINKS } from '../externalLinks'
import styles from '../monitoring.module.css'
import type { TimeRange } from '../types'

const RANGE_OPTIONS: readonly { value: TimeRange; label: string }[] = [
  { value: '15m', label: '15분' },
  { value: '1h', label: '1시간' },
  { value: '6h', label: '6시간' },
  { value: '24h', label: '24시간' },
]

interface MonitoringToolbarProps {
  range: TimeRange
  onRangeChange: (range: TimeRange) => void
  autoRefresh: boolean
  onToggleAutoRefresh: () => void
}

export function MonitoringToolbar({
  range,
  onRangeChange,
  autoRefresh,
  onToggleAutoRefresh,
}: MonitoringToolbarProps) {
  return (
    <div className={styles.toolbar}>
      <h1 className={styles.pageTitle}>시스템 상태</h1>
      <div className={styles.toolbarActions}>
        <SegmentedControl label="조회 기간" options={RANGE_OPTIONS} value={range} onChange={onRangeChange} />
        <Button aria-pressed={autoRefresh} aria-label="15초마다 자동 새로고침" onClick={onToggleAutoRefresh}>
          {autoRefresh ? '↻ 15초마다' : '자동 갱신 꺼짐'}
        </Button>
        <ExternalLink variant="button" href={EXTERNAL_LINKS.grafana}>
          Grafana
        </ExternalLink>
        <ExternalLink variant="button" href={EXTERNAL_LINKS.cloudwatch}>
          CloudWatch
        </ExternalLink>
      </div>
    </div>
  )
}
