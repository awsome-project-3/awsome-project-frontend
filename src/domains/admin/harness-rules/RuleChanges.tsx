import styles from './harnessRules.module.css'
import type { HarnessRuleChange } from './types'
import { useRuleChanges } from './useRuleChanges'

const LABELS: Record<string, string> = {
  enabled: '상태',
  block_message: '안내 문구',
  block_phrases: '차단할 문구',
  allow_phrases: '제외할 문구',
  criteria: '차단 기준',
  exam_only: '시험 중에만 적용',
  max_tokens: '토큰 상한',
}

export function RuleChanges({ ruleId }: { ruleId: number }) {
  const { changes, error } = useRuleChanges(ruleId)

  return (
    <section className={styles.changes}>
      <h3>변경 이력</h3>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {!changes && !error && <p>변경 이력을 불러오고 있어요</p>}
      {changes?.length === 0 && <p>변경한 적이 없어요</p>}
      <ol>
        {changes?.map((change) => (
          <li key={change.id}>
            <strong>{change.reason}</strong>
            <small>
              {new Date(change.changed_at).toLocaleString('ko-KR')} · 관리자 ID {change.changed_by} ·
              설정 버전 {change.version_no}
            </small>
            <ul>
              {describe(change).map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>
    </section>
  )
}

function describe({ before_value, after_value }: HarnessRuleChange) {
  if (!before_value) return ['규칙 등록']
  const before = flatten(before_value)
  const after = flatten(after_value)
  return Object.keys(after)
    .filter((name) => JSON.stringify(before[name]) !== JSON.stringify(after[name]))
    .map((name) => `${LABELS[name] ?? name}: ${show(before[name])} → ${show(after[name])}`)
}

const flatten = ({
  enabled,
  threshold,
}: HarnessRuleChange['after_value']): Record<string, unknown> => ({
  enabled,
  ...threshold,
})

function show(value: unknown) {
  if (typeof value === 'boolean') return value ? '켜짐' : '꺼짐'
  if (Array.isArray(value)) return value.length ? value.join(', ') : '없음'
  return String(value ?? '없음')
}
