import { Button } from '../../components/Button'
import { TutorAnswer } from './TutorAnswer'
import styles from './tutor.module.css'
import type { BlockReport } from './types'

interface BlockReportResultProps {
  report: BlockReport
  loading: boolean
  onRefresh: () => void
}

/** 신고 접수 상태와 관리자 결정. 오탐이면 다시 만든 답변도 표시 */
export function BlockReportResult({ report, loading, onRefresh }: BlockReportResultProps) {
  const { decision } = report
  const refresh = (
    <Button disabled={loading} onClick={onRefresh}>
      {loading ? '확인하는 중' : '결과 확인'}
    </Button>
  )

  if (!decision) {
    return (
      <section className={styles.report} role="status">
        <strong>신고가 접수됐어요</strong>
        <p>관리자가 검토하고 있어요. 검토가 끝나면 이 화면 위쪽에 알려 드려요.</p>
        {refresh}
      </section>
    )
  }
  return (
    <section className={styles.report} role="status">
      <strong>
        {decision.decision === 'CONFIRM_FALSE_POSITIVE' ? '잘못 차단된 것으로 확인됐어요' : '차단이 유지됐어요'}
      </strong>
      <p>관리자 의견: {decision.reason}</p>
      {decision.answer && (
        <>
          <p>신고한 질문에 다시 답변했어요.</p>
          <div className={styles.assistant}>
            <TutorAnswer content={decision.answer} source={decision.answer_source} />
          </div>
        </>
      )}
      {decision.answer_status === 'BLOCKED_AGAIN' && (
        <p>다시 만든 답변이 다른 규칙에 걸려 보여 드릴 수 없어요.</p>
      )}
      {decision.answer_status === 'AFTER_EXAM' && (
        <>
          <p>답변은 시험이 끝나면 볼 수 있어요.</p>
          {refresh}
        </>
      )}
    </section>
  )
}
