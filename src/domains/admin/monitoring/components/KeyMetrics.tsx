import { formatNumber, NO_VALUE } from '../format'
import styles from '../monitoring.module.css'
import type { KeyMetric } from '../types'

const WIDTH = 164
const HEIGHT = 30

/** 값이 없는 시점은 건너뛰고 앞뒤 값을 연결. */
function toSparklinePoints(series: (number | null)[]) {
  const values = series.filter((value) => value !== null)
  const min = Math.min(...values)
  const span = Math.max(...values) - min || 1
  return series
    .map((value, index) => {
      if (value === null) return null
      const x = (index * WIDTH) / Math.max(1, series.length - 1)
      const y = 2 + (HEIGHT - 4) * (1 - (value - min) / span)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .filter((point) => point !== null)
    .join(' ')
}

export function KeyMetrics({ metrics }: { metrics: KeyMetric[] }) {
  return (
    <ul className={styles.metricGrid} aria-label="핵심 지표">
      {metrics.map((metric) => (
        <li key={metric.key} className={styles.metric} data-key={metric.key} data-status={metric.status}>
          <span className={styles.metricLabel}>{metric.label}</span>
          <strong className={styles.metricValue}>
            {metric.value === null ? NO_VALUE : `${formatNumber(metric.value)}${metric.unit}`}
          </strong>
          <span className={styles.metricNote}>
            {metric.note}
            {metric.key === 'availability' && metric.status === 'delayed' && ' 미달'}
          </span>
          <svg className={styles.sparkline} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
            <polyline points={toSparklinePoints(metric.series)} />
          </svg>
        </li>
      ))}
    </ul>
  )
}
