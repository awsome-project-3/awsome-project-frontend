import { useState, type PointerEvent } from 'react'
import { Card } from '../../../../components/Card'
import { Tag } from '../../../../components/Tag'
import { formatTime } from '../format'
import styles from '../monitoring.module.css'
import type { Trend } from '../types'

const WIDTH = 305
const PLOT_LEFT = 34
const PLOT_RIGHT = 299
const PLOT_TOP = 6
const PLOT_BOTTOM = 124
const SERIES_COLORS = ['var(--color-info)', 'var(--color-success)']

export function TrendChart({ trend }: { trend: Trend }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const lastIndex = Math.max(1, (trend.series[0]?.values.length ?? 0) - 1)
  const valueUnit = trend.value_unit ?? trend.unit

  const toX = (index: number) => PLOT_LEFT + (index * (PLOT_RIGHT - PLOT_LEFT)) / lastIndex
  const toY = (value: number) => PLOT_BOTTOM - (value / trend.axis_max) * (PLOT_BOTTOM - PLOT_TOP)
  const start = Date.parse(trend.started_at)
  const duration = Date.parse(trend.ended_at) - start
  const timeAt = (ratio: number) => formatTime(new Date(start + duration * ratio).toISOString())

  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - left) / width) * WIDTH
    const index = Math.round(((x - PLOT_LEFT) / (PLOT_RIGHT - PLOT_LEFT)) * lastIndex)
    setActiveIndex(Math.min(lastIndex, Math.max(0, index)))
  }

  // 그래프 위에 포인터가 있으면 해당 시점, 없으면 마지막 값을 범례에 표시.
  const shownIndex = activeIndex ?? lastIndex
  const shownValues = trend.series.map(({ name, values }) => `${name} ${values[shownIndex]}${valueUnit}`)

  return (
    <Card title={trend.title} action={<Tag>{trend.source}</Tag>}>
      <div className={styles.chartLegend}>
        {trend.series.map((series, index) => (
          <span key={series.name} className={styles.legendItem}>
            <span className={styles.legendLine} style={{ background: SERIES_COLORS[index] }} aria-hidden="true" />
            {series.name}
            <strong>
              {series.values[shownIndex]}
              {valueUnit}
            </strong>
          </span>
        ))}
        {activeIndex !== null && <span className={styles.legendTime}>{timeAt(activeIndex / lastIndex)}</span>}
      </div>
      <svg
        className={styles.chart}
        viewBox={`0 0 ${WIDTH} 152`}
        role="img"
        aria-label={`${trend.title} 추이. ${shownValues.join(', ')}`}
        onPointerMove={handlePointerMove}
        onPointerLeave={() => setActiveIndex(null)}
      >
        <rect width={WIDTH} height="152" fill="transparent" />
        {trend.axis_ticks.map((tick) => (
          <g key={tick}>
            <line className={styles.gridLine} x1={PLOT_LEFT} x2={WIDTH} y1={toY(tick)} y2={toY(tick)} />
            <text className={styles.axisText} x={PLOT_LEFT - 8} y={toY(tick) + 4} textAnchor="end">
              {tick}
              {trend.unit}
            </text>
          </g>
        ))}
        {trend.threshold !== null && (
          <g>
            <line
              className={styles.thresholdLine}
              x1={PLOT_LEFT}
              x2={WIDTH}
              y1={toY(trend.threshold)}
              y2={toY(trend.threshold)}
            />
            <text className={styles.thresholdText} x={PLOT_LEFT + 4} y={toY(trend.threshold) - 5}>
              기준 {trend.threshold}
              {trend.unit}
            </text>
          </g>
        )}
        {activeIndex !== null && (
          <line className={styles.cursorLine} x1={toX(activeIndex)} x2={toX(activeIndex)} y1={PLOT_TOP} y2={PLOT_BOTTOM} />
        )}
        {trend.series.map((series, index) => (
          <g key={series.name}>
            <polyline
              className={styles.chartLine}
              stroke={SERIES_COLORS[index]}
              points={series.values.map((value, i) => `${toX(i).toFixed(1)},${toY(value).toFixed(1)}`).join(' ')}
            />
            {series.values.length > 0 && (
              <circle
                className={styles.chartPoint}
                cx={toX(shownIndex)}
                cy={toY(series.values[shownIndex])}
                r="4"
                fill={SERIES_COLORS[index]}
              />
            )}
          </g>
        ))}
        <text className={styles.axisText} x={PLOT_LEFT} y="146">
          {timeAt(0)}
        </text>
        <text className={styles.axisText} x={(PLOT_LEFT + PLOT_RIGHT) / 2} y="146" textAnchor="middle">
          {timeAt(0.5)}
        </text>
        <text className={styles.axisText} x={WIDTH} y="146" textAnchor="end">
          {timeAt(1)}
        </text>
      </svg>
    </Card>
  )
}
