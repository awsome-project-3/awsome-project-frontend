import { useState } from 'react'
import type { BlockReport, TutorMessage } from './types'
import { useBlockReport } from './useBlockReport'

export default function BlockedAnswer({ message }: { message: TutorMessage }) {
  return (
    <>
      <div className="tutor-blocked">
        <strong>답변이 차단되었습니다</strong>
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
    <div className="tutor-report">
      {report ? (
        <ReportStatus report={report} pending={pending} onRefresh={refresh} />
      ) : reportId ? (
        <p>신고 결과를 불러오는 중입니다.</p>
      ) : (
        <>
          <strong>이 차단이 잘못됐나요?</strong>
          <p>정상적인 질문이 막혔다고 생각하면 신고하세요. 강사가 차단이 적절했는지 판단합니다.</p>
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
              <button type="submit" disabled={pending || !reason.trim()}>
                {pending ? '신고하는 중' : '신고 보내기'}
              </button>
              <button type="button" className="tutor-plain" onClick={() => setOpen(false)}>
                취소
              </button>
            </form>
          ) : (
            <button type="button" onClick={() => setOpen(true)}>
              오탐 신고
            </button>
          )}
        </>
      )}
      {error && (
        <p className="tutor-error" role="alert">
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
            ? '오탐으로 확정되었습니다'
            : '차단이 유지되었습니다'}
        </strong>
        <p>강사 의견: {decision.reason}</p>
      </div>
    )
  }
  return (
    <div role="status">
      <strong>신고가 접수되었습니다</strong>
      <p>강사가 검토하고 있습니다.</p>
      <button type="button" disabled={props.pending} onClick={props.onRefresh}>
        {props.pending ? '확인하는 중' : '결과 확인'}
      </button>
    </div>
  )
}
