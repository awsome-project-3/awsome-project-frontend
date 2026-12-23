import { describeAudit } from '../dashboard/format'
import type { AuditLog } from '../dashboard/types'
import { formatDateTime } from '../harness-events/format'
import shared from '../harness-events/harnessEvents.module.css'
import { RulePanel } from '../harness-rules/RulePanel'
import styles from './auditLogs.module.css'
import { CATEGORIES, CATEGORY_OF, getChanges } from './format'

/** 감사 로그 1건의 사유와 바뀐 값 */
export function AuditPanel({ log, onClose }: { log: AuditLog; onClose: () => void }) {
  const changes = getChanges(log.before_value, log.after_value)

  return (
    <RulePanel title="감사 로그" onClose={onClose}>
      <dl className={shared.fields}>
        <dt>작업</dt>
        <dd>
          <strong>{describeAudit(log)}</strong>
        </dd>
        <dt>분류</dt>
        <dd>{CATEGORIES[CATEGORY_OF[log.action]]}</dd>
        <dt>작업자 · 시각</dt>
        <dd>
          {log.actor_name ?? '시스템'} · {formatDateTime(log.occurred_at)}
        </dd>
        <dt>사유</dt>
        <dd>{log.reason || '입력한 사유가 없어요'}</dd>
      </dl>
      {changes.length > 0 && (
        <section className={styles.changes}>
          <h3>바뀐 값</h3>
          {changes.map((change) => (
            <dl key={change.name}>
              <dt>{change.name}</dt>
              <dd data-kind="before">{change.before}</dd>
              <dd data-kind="after">{change.after}</dd>
            </dl>
          ))}
        </section>
      )}
    </RulePanel>
  )
}
