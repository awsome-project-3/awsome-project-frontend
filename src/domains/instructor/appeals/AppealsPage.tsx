import { useSearchParams } from 'react-router'
import { Card } from '../../../components/Card'
import { StatusBadge } from '../../../components/StatusBadge'
import { AppealReviewColumns } from '../../appeal/AppealReviewColumns'
import { AppealReviewDetail } from '../../appeal/AppealReviewDetail'
import { AppealReviewStatus } from '../../appeal/AppealReviewStatus'
import styles from '../../appeal/appealReview.module.css'
import { InstructorLayout } from '../layout/InstructorLayout'
import { AppealDecisionForm } from './AppealDecisionForm'
import { DecisionTable } from './DecisionTable'
import { useAppealReviews } from './useAppealReviews'

/** 담당 강의의 이의신청 검토와 처리 이력. 선택한 신청은 주소의 id로 구분 */
export function AppealsPage() {
  const { waiting, decided, error, reload } = useAppealReviews()
  const [params, setParams] = useSearchParams()
  const selected = [...(waiting ?? []), ...(decided ?? [])].find((item) => String(item.id) === params.get('id'))

  return (
    <InstructorLayout>
      <header className={styles.toolbar}>
        <h1>이의신청 내역</h1>
        {waiting && (
          <StatusBadge tone={waiting.length > 0 ? 'warning' : 'neutral'} label={`검토 대기 ${waiting.length}건`} />
        )}
      </header>
      {waiting && decided ? (
        <div className={styles.stack}>
          <AppealReviewColumns
            items={waiting}
            emptyText="검토할 이의신청이 없어요"
            selectedId={selected?.id}
            onSelect={(id) => setParams({ id: String(id) })}
            renderBadge={() => <StatusBadge tone="warning" label="검토 대기" />}
          >
            {selected && (
              <AppealReviewDetail key={selected.id} review={selected}>
                {!selected.decision && <AppealDecisionForm review={selected} onDecided={reload} />}
              </AppealReviewDetail>
            )}
          </AppealReviewColumns>
          <Card title="내 처리 이력">
            <DecisionTable label="내 처리 이력" reviews={decided} />
          </Card>
        </div>
      ) : (
        <AppealReviewStatus error={error} onRetry={reload} />
      )}
    </InstructorLayout>
  )
}
