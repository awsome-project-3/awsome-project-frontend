import { Card } from '../../../../components/Card'
import { formatWon, toDateKey } from '../format'
import styles from '../monitoring.module.css'
import type { LlmCost } from '../types'

const PLOT_TOP = 10
const PLOT_BOTTOM = 150
const TICK_COUNT = 3

/** 가장 큰 값을 담는 400원 단위 축 간격. */
function getTickStep(maxCost: number) {
  return Math.max(400, Math.ceil(maxCost / TICK_COUNT / 400) * 400)
}

export function LlmCostCard({ cost, now }: { cost: LlmCost; now: string }) {
  const step = getTickStep(Math.max(0, ...cost.daily.map((day) => day.cost_krw)))
  const axisMax = step * TICK_COUNT
  const toY = (value: number) => PLOT_BOTTOM - (value / axisMax) * (PLOT_BOTTOM - PLOT_TOP)
  const today = toDateKey(now)

  return (
    <Card title="이번 달 LLM 비용">
      <div>
        <p className={styles.figure}>
          <strong>{formatWon(cost.month_total_krw)}</strong> / {formatWon(cost.month_budget_krw)} (
          {Math.round((cost.month_total_krw / cost.month_budget_krw) * 100)}%)
        </p>
        <p className={styles.caption}>이 속도면 월말 예상 {formatWon(cost.month_forecast_krw)}</p>
      </div>
      <svg
        className={styles.chart}
        viewBox="0 0 305 172"
        role="img"
        aria-label={`일별 비용. ${cost.daily.map((day) => `${day.date} ${formatWon(day.cost_krw)}`).join(', ')}`}
      >
        {Array.from({ length: TICK_COUNT + 1 }, (_, index) => index * step).map((tick) => (
          <g key={tick}>
            <line className={styles.gridLine} x1="44" x2="305" y1={toY(tick)} y2={toY(tick)} />
            <text className={styles.axisText} x="38" y={toY(tick) + 4} textAnchor="end">
              {tick === 0 ? 0 : formatWon(tick)}
            </text>
          </g>
        ))}
        {cost.daily.map((day, index) => {
          const slot = 261 / cost.daily.length
          const width = Math.min(22, slot * 0.6)
          const center = 44 + slot * (index + 0.5)
          const top = toY(day.cost_krw)
          const isToday = day.date === today
          return (
            <g key={day.date} className={styles.costBar} data-today={isToday}>
              <title>{`${day.date} ${formatWon(day.cost_krw)}`}</title>
              <path
                d={`M${center - width / 2} ${PLOT_BOTTOM}V${Math.min(PLOT_BOTTOM, top + 4)}q0 -4 4 -4h${width - 8}q4 0 4 4V${PLOT_BOTTOM}Z`}
              />
              {isToday && (
                <text className={styles.barValue} x={center} y={top - 5} textAnchor="middle">
                  {formatWon(day.cost_krw)}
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
          <strong>{formatWon(feature.cost_krw)}</strong>
        </div>
      ))}
    </Card>
  )
}
