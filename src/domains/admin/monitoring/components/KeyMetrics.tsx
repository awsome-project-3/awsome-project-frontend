import { formatNumber } from '../format'
import styles from '../monitoring.module.css'
import type { KeyMetric } from '../types'

const WIDTH = 164
const HEIGHT = 30

function toSparklinePoints(values: number[]) {
  const min = Math.min(...values)
  const span = Math.max(...values) - min || 1
  return values
    .map((value, index) => {
      const x = (index * WIDTH) / Math.max(1, values.length - 1)
      const y = 2 + (HEIGHT - 4) * (1 - (value - min) / span)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

export function KeyMetrics({ metrics }: { metrics: KeyMetric[] }) {
  return (
    <ul className={styles.metricGrid} aria-label="핵심 지표">
      {metrics.map((metric) => (
        <li key={metric.key} className={styles.metric} data-status={metric.status}>
          <span className={styles.metricLabel}>{metric.label}</span>
          <strong className={styles.metricValue}>
            {formatNumber(metric.value)}
            {metric.unit}
          </strong>
          <span className={styles.metricNote}>{metric.note}</span>
          <svg className={styles.sparkline} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
            <polyline points={toSparklinePoints(metric.series)} />
          </svg>
        </li>
      ))}
    </ul>
  )
}
