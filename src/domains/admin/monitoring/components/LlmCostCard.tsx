import { Card } from '../../../../components/Card'
import { formatUsd } from '../../dashboard/format'
import { toDateKey } from '../format'
import styles from '../monitoring.module.css'
import type { LlmCost } from '../types'

const PLOT_TOP = 10
const PLOT_BOTTOM = 150
const TICK_COUNT = 3

/** 가장 큰 값을 담는 축 간격. 유효 숫자 1자리로 올림. */
function getTickStep(maxCost: number) {
  if (maxCost === 0) return 0.01
  const unit = 10 ** Math.floor(Math.log10(maxCost / TICK_COUNT))
  return Math.ceil(maxCost / TICK_COUNT / unit) * unit
}

export function LlmCostCard({ cost, now }: { cost: LlmCost; now: string }) {
  const daily = cost.daily.map((day) => ({ ...day, cost: Number(day.cost_usd) }))
  const total = Number(cost.month_total_usd)
  const budget = Number(cost.month_budget_usd)
  const step = getTickStep(Math.max(0, ...daily.map((day) => day.cost)))
  const axisMax = step * TICK_COUNT
  const toY = (value: number) => PLOT_BOTTOM - (value / axisMax) * (PLOT_BOTTOM - PLOT_TOP)
  const today = toDateKey(now)

  return (
    <Card title="이번 달 LLM 비용">
      <div>
        <p className={styles.figure}>
          <strong>{formatUsd(cost.month_total_usd)}</strong> / {formatUsd(cost.month_budget_usd)}
          {budget > 0 && ` (${((total / budget) * 100).toFixed(1)}%)`}
        </p>
        <p className={styles.caption}>이 속도면 월말 예상 {formatUsd(cost.month_forecast_usd)}</p>
      </div>
      <svg
        className={styles.chart}
        viewBox="0 0 305 172"
        role="img"
        aria-label={`일별 비용. ${daily.map((day) => `${day.date} ${formatUsd(day.cost_usd)}`).join(', ')}`}
      >
        {Array.from({ length: TICK_COUNT + 1 }, (_, index) => index * step).map((tick) => (
          <g key={tick}>
            <line className={styles.gridLine} x1="44" x2="305" y1={toY(tick)} y2={toY(tick)} />
            <text className={styles.axisText} x="38" y={toY(tick) + 4} textAnchor="end">
              {tick === 0 ? 0 : `$${Number(tick.toPrecision(2))}`}
            </text>
          </g>
        ))}
        {daily.map((day, index) => {
          const slot = 261 / daily.length
          const width = Math.min(22, slot * 0.6)
          const center = 44 + slot * (index + 0.5)
          const top = toY(day.cost)
          const isToday = day.date === today
          return (
            <g key={day.date} className={styles.costBar} data-today={isToday}>
              <title>{`${day.date} ${formatUsd(day.cost_usd)}`}</title>
              <path
                d={`M${center - width / 2} ${PLOT_BOTTOM}V${Math.min(PLOT_BOTTOM, top + 4)}q0 -4 4 -4h${width - 8}q4 0 4 4V${PLOT_BOTTOM}Z`}
              />
              {isToday && (
                <text className={styles.barValue} x={center} y={top - 5} textAnchor="middle">
                  {formatUsd(day.cost_usd)}
                </text>
              )}
              <text className={styles.axisText} x={center} y="167" textAnchor="middle">
                {isToday ? '오늘' : `${Number(day.date.slice(-2))}일`}
              </text>
            </g>
          )
        })}
      </svg>
      {cost.by_feature.map((feature) => (
        <div key={feature.name} className={styles.keyValue}>
          <span>{feature.name}</span>
          <strong>{formatUsd(feature.cost_usd)}</strong>
        </div>
      ))}
    </Card>
  )
}
