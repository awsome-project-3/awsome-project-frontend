import type { ReactNode } from 'react'
import styles from './dashboard.module.css'
import { countCalls, formatPercent, formatUsd, getFeatureName, toPercent } from './format'
import type { Dashboard } from './types'

function Stat({ label, value, note }: { label: string; value: ReactNode; note: string }) {
  return (
    <div className={styles.stat}>
      <dt>{label}</dt>
      <dd className={styles.statValue}>{value}</dd>
      <dd className={styles.caption}>{note}</dd>
    </div>
  )
}

export function DashboardStats({ data }: { data: Dashboard }) {
  const { learners, ai_usage, cost, harness } = data
  const byFeature = new Map<string, number>()
  for (const { feature, request_count } of ai_usage) {
    byFeature.set(feature, (byFeature.get(feature) ?? 0) + request_count)
  }
  const calls = [...byFeature].map(([feature, count]) => `${getFeatureName(feature)} ${count.toLocaleString()}`)
  const falsePositive = toPercent(harness.false_positive_today, harness.blocked_today)

  return (
    <dl className={styles.stats}>
      <Stat
        label="오늘 활성 학습자"
        value={`${learners.active_today.toLocaleString()}명`}
        note={`전체 수강생 ${learners.total.toLocaleString()}명`}
      />
      <Stat
        label="오늘 AI 호출"
        value={`${countCalls(ai_usage).toLocaleString()}회`}
        note={calls.join(' · ') || '아직 호출이 없어요'}
      />
      <Stat
        label="오늘 AI 비용"
        value={formatUsd(cost.today_usd)}
        note={`이번 달 ${formatUsd(cost.month_usd)}`}
      />
      <Stat
        label="오늘 차단 / 오탐"
        value={`${harness.blocked_today.toLocaleString()} / ${harness.false_positive_today.toLocaleString()}`}
        note={`오탐률 ${formatPercent(falsePositive)}`}
      />
    </dl>
  )
}
