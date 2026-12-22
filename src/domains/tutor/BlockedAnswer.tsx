import { useState } from 'react'
import { Button } from '../../components/Button'
import { TutorAnswer } from './TutorAnswer'
import styles from './tutor.module.css'
import type { BlockReport, TutorMessage } from './types'
import { useBlockReport } from './useBlockReport'

export function BlockedAnswer({ message }: { message: TutorMessage }) {
  return (
    <>
      <div className={styles.blocked}>
        <strong>답변이 차단되었어요</strong>
        <p>{message.content}</p>
        {message.rule_code && <small>차단 규칙: {message.rule_code}</small>}
      </div>
      {message.harness_event_id && (
        <ReportCard eventId={message.harness_event_id} reportId={message.block_report_id} />
      )}
    </>
  )
}

function ReportCard({ eventId, reportId }: { eventId: number; reportId?: number | null }) {
  const [open, setOpen] = useState(false)
  const [reason, setReason] = useState('')
  const { report, pending, error, submit, refresh } = useBlockReport(eventId, reportId)

  return (
    <div className={styles.report}>
      {report ? (
        <ReportStatus report={report} pending={pending} onRefresh={refresh} />
      ) : reportId ? (
        <p>신고 결과를 불러오고 있어요</p>
      ) : (
        <>
          <strong>이 차단이 잘못됐나요?</strong>
          <p>정상적인 질문이 막혔다고 생각하면 신고하세요. 강사가 차단이 적절했는지 판단해요.</p>
          {open ? (
            <form
              onSubmit={(event) => {
                event.preventDefault()
                submit(reason.trim())
              }}
            >
              <textarea
                aria-label="신고 사유"
                placeholder="신고 사유를 입력하세요"
                rows={3}
                maxLength={1000}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
              <Button type="submit" variant="primary" disabled={pending || !reason.trim()}>
                {pending ? '신고하는 중' : '신고 보내기'}
              </Button>
              <Button onClick={() => setOpen(false)}>취소</Button>
            </form>
          ) : (
            <Button onClick={() => setOpen(true)}>오탐 신고</Button>
          )}
        </>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

function ReportStatus(props: { report: BlockReport; pending: boolean; onRefresh: () => void }) {
  const { decision } = props.report
  if (decision) {
    return (
      <div role="status">
        <strong>
          {decision.decision === 'CONFIRM_FALSE_POSITIVE'
            ? '오탐으로 확정되었어요'
            : '차단이 유지되었어요'}
        </strong>
        <p>강사 의견: {decision.reason}</p>
        {decision.answer && (
          <TutorAnswer content={decision.answer} source={decision.answer_source} />
        )}
        {decision.answer_status === 'BLOCKED_AGAIN' && (
          <p>다시 만든 답변이 다른 규칙에 걸려 보여 드릴 수 없어요.</p>
        )}
        {decision.answer_status === 'AFTER_EXAM' && (
          <>
            <p>답변은 시험이 끝나면 볼 수 있어요.</p>
            <RefreshButton {...props} />
          </>
        )}
      </div>
    )
  }
  return (
    <div role="status">
      <strong>신고가 접수되었어요</strong>
      <p>강사가 검토하고 있어요.</p>
      <RefreshButton {...props} />
    </div>
  )
}

function RefreshButton({ pending, onRefresh }: { pending: boolean; onRefresh: () => void }) {
  return (
    <Button disabled={pending} onClick={onRefresh}>
      {pending ? '확인하는 중' : '결과 확인'}
    </Button>
  )
}
