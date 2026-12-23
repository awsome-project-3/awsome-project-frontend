import { Card } from '../../../../components/Card'
import styles from '../monitoring.module.css'
import type { HarnessRuleStat } from '../types'

export function HarnessChart({ rules }: { rules: HarnessRuleStat[] }) {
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
    </Card>
  )
}
