import { Card } from '../../../../components/Card'
import styles from '../monitoring.module.css'
import type { HarnessStats } from '../types'

export function HarnessChart({ harness }: { harness: HarnessStats }) {
  const { rules, suggestions } = harness
  const maxBlocked = Math.max(1, ...rules.map((rule) => rule.blocked))
  const totalBlocked = rules.reduce((sum, rule) => sum + rule.blocked, 0)
  const totalFalsePositive = rules.reduce((sum, rule) => sum + rule.false_positive, 0)

  return (
    <Card title="하네스 차단·오탐 (30일)">
      <div className={styles.chartLegend}>
        <span className={styles.legendItem}>
          <span className={styles.legendBar} data-kind="blocked" aria-hidden="true" />
          정상 차단
        </span>
        <span className={styles.legendItem}>
          <span className={styles.legendBar} data-kind="false-positive" aria-hidden="true" />
          오탐 확정
        </span>
        <span className={styles.legendItem}>
          <strong>
            차단 {totalBlocked} / 오탐 {totalFalsePositive}
          </strong>
        </span>
      </div>
      <ul className={styles.harnessList}>
        {rules.map((rule) => (
          <li key={rule.code}>
            <div className={styles.keyValue}>
              <span>{rule.code}</span>
              <strong>
                {rule.blocked} / {rule.false_positive}
              </strong>
            </div>
            <div className={styles.harnessBar} style={{ width: `${(rule.blocked / maxBlocked) * 100}%` }} aria-hidden="true">
              <span data-kind="blocked" style={{ flexGrow: rule.blocked - rule.false_positive }} />
              {rule.false_positive > 0 && <span data-kind="false-positive" style={{ flexGrow: rule.false_positive }} />}
            </div>
          </li>
        ))}
      </ul>
      {suggestions.length > 0 && (
        <div className={styles.suggestion}>
          <strong>개선 제안 {suggestions.length}건</strong>
          {suggestions.map((suggestion) => (
            <p key={suggestion}>{suggestion}</p>
          ))}
          {/* 하네스 규칙 화면 구현 후 링크로 변경 */}
          <span title="준비 중인 화면이에요">하네스 규칙에서 검토 ›</span>
        </div>
      )}
    </Card>
  )
}
