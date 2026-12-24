import { Card } from '../../../../components/Card'
import { DataTable, type DataTableColumn } from '../../../../components/DataTable'
import { formatDuration, formatNumber, NO_VALUE } from '../format'
import styles from '../monitoring.module.css'
import type { ModelUsage } from '../types'

const COLORS = ['var(--color-info)', 'var(--color-success)', 'var(--color-placeholder)']
const GAP_PERCENT = 0.6

/** 모델 이름과 용도를 두 줄로 표시. 예: OpenAI · gpt-5.4-mini / 답변 검사 */
function ModelName({ model }: { model: string }) {
  const [name, usage] = model.split(/ \(|\)$/)
  return (
    <span className={styles.modelName}>
      {name}
      {usage && <small>{usage}</small>}
    </span>
  )
}

const COLUMNS: readonly DataTableColumn<ModelUsage>[] = [
  { key: 'model', header: '모델', width: '49%', render: (row) => <ModelName model={row.model} /> },
  { key: 'error', header: '오류율', width: '23%', render: (row) => (row.error_percent === null ? NO_VALUE : `${row.error_percent.toFixed(1)}%`) },
  {
    key: 'latency',
    header: '응답 시간',
    render: (row) => (
      <span className={row.status === 'delayed' ? styles.warningText : undefined}>{formatDuration(row.p95_latency_ms)}</span>
    ),
  },
]

interface ModelUsageCardProps {
  models: ModelUsage[]
  /** 조회하지 못하면 null */
  requestCount: number | null
  /** 화면에서 고른 조회 기간. 예: 6시간 */
  period: string
}

export function ModelUsageCard({ models, requestCount, period }: ModelUsageCardProps) {
  const countText = requestCount === null ? NO_VALUE : `${formatNumber(requestCount)}회`

  return (
    <Card title="모델별 호출 비중">
      <div className={styles.donutRow}>
        <svg className={styles.donut} viewBox="0 0 150 150" aria-hidden="true">
          {models.map((model, index) => {
            const offset = models.slice(0, index).reduce((sum, item) => sum + item.share_percent, 0)
            return (
              <circle
                key={model.model}
                cx="75"
                cy="75"
                r="58"
                pathLength="100"
                stroke={COLORS[index % COLORS.length]}
                strokeDasharray={`${Math.max(0, model.share_percent - GAP_PERCENT)} 100`}
                strokeDashoffset={-offset}
                transform="rotate(-90 75 75)"
              />
            )
          })}
          <text className={styles.donutValue} x="75" y="74" textAnchor="middle">
            {countText}
          </text>
          <text className={styles.donutLabel} x="75" y="92" textAnchor="middle">
            최근 {period}
          </text>
        </svg>
        <ul className={styles.donutLegend}>
          {models.map((model, index) => (
            <li key={model.model}>
              <span className={styles.legendSquare} style={{ background: COLORS[index % COLORS.length] }} aria-hidden="true" />
              <ModelName model={model.model} />
              <strong>{model.share_percent}%</strong>
            </li>
          ))}
        </ul>
      </div>
      <DataTable label="모델별 오류율과 응답 시간" columns={COLUMNS} rows={models} rowKey={(row) => row.model} emptyText={`최근 ${period} 동안 호출한 모델이 없어요`} />
      <p className={styles.caption}>최근 {period} 동안 {countText} · 모두 LiteLLM 경유</p>
    </Card>
  )
}
