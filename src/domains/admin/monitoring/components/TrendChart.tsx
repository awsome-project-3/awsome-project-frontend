import { useState, type PointerEvent } from 'react'
import { Card } from '../../../../components/Card'
import { Tag } from '../../../../components/Tag'
import { formatTime, NO_VALUE } from '../format'
import styles from '../monitoring.module.css'
import type { Trend } from '../types'

const WIDTH = 305
const PLOT_LEFT = 34
const PLOT_RIGHT = 299
const PLOT_TOP = 6
const PLOT_BOTTOM = 124
const SERIES_COLORS = ['var(--color-info)', 'var(--color-success)']

/** 가장 큰 값과 기준값을 담는 축. 눈금은 1, 2, 5 단위. */
function getTicks(values: number[], threshold: number | null) {
  const max = Math.max(1, (threshold ?? 0) * 1.2, ...values)
  const unit = 10 ** Math.floor(Math.log10(max / 3))
  const step = ([1, 2, 5, 10].find((size) => size * unit * 3 >= max) ?? 10) * unit
  return [0, 1, 2, 3].map((index) => Number((index * step).toPrecision(3)))
}

/** 값이 없는 시점에서 나눔. 나눈 구간 사이는 점선으로 연결. */
function toSegments(values: (number | null)[]) {
  const segments: { index: number; value: number }[][] = []
  values.forEach((value, index) => {
    if (value === null) return
    const last = segments.at(-1)
    if (last?.at(-1)?.index === index - 1) last.push({ index, value })
    else segments.push([{ index, value }])
  })
  return segments
}

export function TrendChart({ trend }: { trend: Trend }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null)
  const lastIndex = Math.max(1, (trend.series[0]?.values.length ?? 0) - 1)
  const valueUnit = trend.value_unit ?? trend.unit

  const ticks = getTicks(
    trend.series.flatMap(({ values }) => values.filter((value) => value !== null)),
    trend.threshold,
  )
  const axisMax = ticks[ticks.length - 1]
  const toText = (value: number | null | undefined) => (value == null ? NO_VALUE : `${value}${valueUnit}`)

  const toX = (index: number) => PLOT_LEFT + (index * (PLOT_RIGHT - PLOT_LEFT)) / lastIndex
  const toY = (value: number) => PLOT_BOTTOM - (value / axisMax) * (PLOT_BOTTOM - PLOT_TOP)
  const start = Date.parse(trend.started_at)
  const duration = Date.parse(trend.ended_at) - start
  const timeAt = (ratio: number) => formatTime(new Date(start + duration * ratio).toISOString())

  function handlePointerMove(event: PointerEvent<SVGSVGElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - left) / width) * WIDTH
    const index = Math.round(((x - PLOT_LEFT) / (PLOT_RIGHT - PLOT_LEFT)) * lastIndex)
    setActiveIndex(Math.min(lastIndex, Math.max(0, index)))
  }

  const chartSeries = trend.series.map((series) => ({ ...series, segments: toSegments(series.values) }))
  const hasGap = chartSeries.some(({ segments }) => segments.length > 1)

  // 그래프 위에 포인터가 있으면 해당 시점, 없으면 마지막 값을 범례에 표시.
  const shownIndex = activeIndex ?? lastIndex
  const shownValues = trend.series.map(({ name, values }) => `${name} ${toText(values[shownIndex])}`)

  return (
    <Card title={trend.title} action={<Tag>{trend.source}</Tag>}>
      {trend.description && <p className={styles.caption}>{trend.description}</p>}
      <div className={styles.chartLegend}>
        {trend.series.map((series, index) => (
          <span key={series.name} className={styles.legendItem}>
            <span className={styles.legendLine} style={{ background: SERIES_COLORS[index] }} aria-hidden="true" />
            {series.name}
            <strong>
              {toText(series.values[shownIndex])}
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
        {ticks.map((tick) => (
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
        {chartSeries.map((series, index) => (
          <g key={series.name}>
            {series.segments.slice(1).map((points, order) => {
              const from = series.segments[order].at(-1)!
              return (
                <line
                  key={points[0].index}
                  className={styles.chartGap}
                  stroke={SERIES_COLORS[index]}
                  x1={toX(from.index)}
                  y1={toY(from.value)}
                  x2={toX(points[0].index)}
                  y2={toY(points[0].value)}
                />
              )
            })}
            {series.segments.map((points) =>
              points.length === 1 ? (
                <circle
                  key={points[0].index}
                  cx={toX(points[0].index)}
                  cy={toY(points[0].value)}
                  r="2"
                  fill={SERIES_COLORS[index]}
                />
              ) : (
                <polyline
                  key={points[0].index}
                  className={styles.chartLine}
                  stroke={SERIES_COLORS[index]}
                  points={points.map((point) => `${toX(point.index).toFixed(1)},${toY(point.value).toFixed(1)}`).join(' ')}
                />
              ),
            )}
            {series.values[shownIndex] != null && (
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
      {hasGap && <p className={styles.caption}>점선: 호출이 없어 값이 없는 구간</p>}
    </Card>
  )
}
