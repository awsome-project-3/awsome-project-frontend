import { Card } from '../../../components/Card'
import { getResult } from './format'
import styles from './harnessEvents.module.css'
import type { HarnessEvent } from './types'

/** 결과별 건수와 규칙별 차단 건수 */
export function EventSummary({ events }: { events: HarnessEvent[] }) {
  const results = events.map(getResult)
  const stats = [
    { label: '전체 차단', count: events.length },
    { label: '신고 대기', count: results.filter((result) => result === 'WAITING').length },
    { label: '오탐 확정', count: results.filter((result) => result === 'FALSE_POSITIVE').length },
  ]
  const byRule = new Map<string, number>()
  for (const { rule_code } of events) byRule.set(rule_code, (byRule.get(rule_code) ?? 0) + 1)
  const rules = [...byRule].sort((a, b) => b[1] - a[1])

  return (
    <div className={styles.summary}>
      <Card title="최근 30일">
        <dl className={styles.stats}>
          {stats.map(({ label, count }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{count}건</dd>
            </div>
          ))}
        </dl>
      </Card>
      <Card title="규칙별 차단">
        {rules.length === 0 && <p className={styles.caption}>차단한 질문이 없어요</p>}
        <ul className={styles.bars}>
          {rules.map(([code, count]) => (
            <li key={code}>
              <span>{code}</span>
              <span className={styles.track}>
                <span style={{ width: `${(count / rules[0][1]) * 100}%` }} />
              </span>
              <span>{count}건</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
