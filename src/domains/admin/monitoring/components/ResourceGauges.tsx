import { Card } from '../../../../components/Card'
import { NO_VALUE } from '../format'
import styles from '../monitoring.module.css'
import type { ResourceUsage } from '../types'

const CENTER_X = 105
const CENTER_Y = 88
const RADIUS = 66

function pointAt(ratio: number, radius = RADIUS) {
  const angle = Math.PI * (1 - ratio)
  return `${(CENTER_X + radius * Math.cos(angle)).toFixed(2)} ${(CENTER_Y - radius * Math.sin(angle)).toFixed(2)}`
}

function arcTo(ratio: number) {
  return `M${pointAt(0)}A${RADIUS} ${RADIUS} 0 0 1 ${pointAt(ratio)}`
}

function describeUsage({ threshold_percent, detail, usage_text }: ResourceUsage, isOver: boolean) {
  if (!isOver && usage_text) return usage_text
  const threshold = `기준 ${threshold_percent}%${isOver ? ' 초과' : ''}`
  return detail ? `${threshold} · ${detail}` : threshold
}

/** 기준값 미만은 파랑, 기준값 이상은 빨강으로 표시. */
function Gauge({ resource }: { resource: ResourceUsage }) {
  const { label, percent, threshold_percent } = resource
  const isOver = percent !== null && percent >= threshold_percent
  const note = describeUsage(resource, isOver)
  const value = Math.min(1, Math.max(0, (percent ?? 0) / 100))
  const text = percent === null ? NO_VALUE : `${percent}%`
  const threshold = threshold_percent / 100

  return (
    <li className={styles.gauge} data-over={isOver}>
      <svg viewBox="0 0 210 100" role="img" aria-label={`${label} ${text}, ${note}`}>
        <path className={styles.gaugeTrack} d={arcTo(1)} />
        {percent !== null && <path className={styles.gaugeValue} d={arcTo(value)} />}
        {isOver && (
          <path className={styles.gaugeTickGap} d={`M${pointAt(threshold, 54)}L${pointAt(threshold, 78)}`} />
        )}
        <path className={styles.gaugeTick} d={`M${pointAt(threshold, 56)}L${pointAt(threshold, 76)}`} />
        <text x={CENTER_X} y="80" textAnchor="middle">
          {text}
        </text>
      </svg>
      <strong>{label}</strong>
      <span>{note}</span>
    </li>
  )
}

export function ResourceGauges({ resources }: { resources: ResourceUsage[] }) {
  return (
    <Card title="리소스 사용률" action={<span className={styles.thresholdLegend}>알람 기준</span>}>
      <ul className={styles.gaugeGrid}>
        {resources.map((resource) => (
          <Gauge key={resource.key} resource={resource} />
        ))}
      </ul>
    </Card>
  )
}
