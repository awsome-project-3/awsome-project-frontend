import { Button } from '../../../../components/Button'
import { SegmentedControl } from '../../../../components/SegmentedControl'
import { RANGE_LABELS } from '../format'
import styles from '../monitoring.module.css'
import type { TimeRange } from '../types'
import { GrafanaButton } from './GrafanaButton'

const RANGE_OPTIONS = (['15m', '1h', '6h', '24h'] as const).map((value) => ({ value, label: RANGE_LABELS[value] }))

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
        <GrafanaButton variant="button" dashboard="awsome-service">
          Grafana
        </GrafanaButton>
        <GrafanaButton variant="button" dashboard="awsome-aws">
          CloudWatch
        </GrafanaButton>
      </div>
    </div>
  )
}
