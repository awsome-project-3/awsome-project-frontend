import { useState } from 'react'
import { Link } from 'react-router'
import { MarkdownContent } from '../../../components/MarkdownContent'
import { StatusBadge } from '../../../components/StatusBadge'
import { RulePanel } from '../harness-rules/RulePanel'
import { decideReport } from './api'
import { DecisionForm } from './DecisionForm'
import { formatDateTime, getResult, MODES, RESULTS } from './format'
import styles from './harnessEvents.module.css'
import type { Decision, HarnessEvent } from './types'

interface EventPanelProps {
  event: HarnessEvent
  onClose: () => void
  /** 결정했거나 다른 창에서 먼저 결정했을 수 있을 때 목록을 새로 불러오기 위해 호출 */
  onChanged: () => Promise<void>
}

/** 차단 기록의 상세 내용과 신고 검토 */
export function EventPanel({ event, onClose, onChanged }: EventPanelProps) {
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const { report } = event

  async function decide(reportId: number, decision: Decision, reason: string) {
    setPending(true)
    setError('')
    try {
      await decideReport(reportId, decision, reason)
    } catch (caught) {
      setError((caught as Error).message)
    }
    await onChanged()
    setPending(false)
  }

  return (
    <RulePanel title="차단 기록" onClose={onClose}>
      <dl className={styles.fields}>
        <dt>결과</dt>
        <dd>
          <StatusBadge {...RESULTS[getResult(event)]} />
        </dd>
        <dt>차단된 질문</dt>
        <dd className={styles.question}>{event.question}</dd>
        <dt>차단한 규칙</dt>
        <dd>
          <strong>{event.rule_code}</strong> {event.rule_description}
        </dd>
        <dt>학생 · 강의</dt>
        <dd>
          {event.student_nickname} · {event.course_title}
        </dd>
        <dt>모드 · 차단 시각</dt>
        <dd>
          {MODES[event.context]} · {formatDateTime(event.occurred_at)}
        </dd>
        <dt>학생의 신고 사유</dt>
        <dd>{report ? report.reason : '신고하지 않았어요'}</dd>
        {report?.decision && (
          <>
            <dt>관리자 의견 · {formatDateTime(report.decision.decided_at)}</dt>
            <dd>{report.decision.reason}</dd>
          </>
        )}
      </dl>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {report && !report.decision && (
        <DecisionForm
          inExam={event.context === 'EXAM'}
          pending={pending}
          onDecide={(decision, reason) => void decide(report.id, decision, reason)}
        />
      )}
      {report?.decision?.decision === 'CONFIRM_FALSE_POSITIVE' && (
        <section className={styles.answer}>
          <h3>다시 만든 답변</h3>
          {report.decision.answer ? (
            <>
              <p className={styles.caption}>
                {event.context === 'EXAM'
                  ? '학생은 시험이 끝난 뒤 볼 수 있어요.'
                  : '학생이 신고한 질문 아래에서 볼 수 있어요.'}
              </p>
              <MarkdownContent markdown={report.decision.answer} />
            </>
          ) : (
            <p className={styles.caption}>다른 규칙에 걸려 학생에게 보여 주지 않아요.</p>
          )}
          <p className={styles.caption}>
            이 질문에만 예외를 적용했어요. 비슷한 질문도 통과시키려면{' '}
            <Link to="/admin/harness-rules">하네스 규칙</Link>에서 기준을 수정해 주세요.
          </p>
        </section>
      )}
    </RulePanel>
  )
}
