import { useState } from 'react'
import { useApiQuery } from '../../../api/useApiQuery'
import { StatusBadge } from '../../../components/StatusBadge'
import { AppealReviewColumns } from '../../appeal/AppealReviewColumns'
import { AppealReviewDetail } from '../../appeal/AppealReviewDetail'
import { AppealReviewStatus } from '../../appeal/AppealReviewStatus'
import styles from '../../appeal/appealReview.module.css'
import { AdminLayout } from '../layout/AdminLayout'
import { fetchCorrections } from './api'
import { CorrectionForm } from './CorrectionForm'

/** 강사가 정정을 승인한 문항 수정. 정정 대기 먼저 표시 */
export function QuestionCorrectionsPage() {
  const [version, setVersion] = useState(0)
  const [selectedId, setSelectedId] = useState<number>()
  const { data, error } = useApiQuery(`question-corrections:${version}`, fetchCorrections)
  const reload = () => setVersion((prev) => prev + 1)
  const selected = data?.items.find((item) => item.id === selectedId)

  return (
    <AdminLayout activeMenu="contents">
      <header className={styles.toolbar}>
        <h1>문항 정정</h1>
        {data && (
          <StatusBadge
            tone={data.waiting_count > 0 ? 'warning' : 'neutral'}
            label={`정정 대기 ${data.waiting_count}건`}
          />
        )}
      </header>
      {data ? (
        <AppealReviewColumns
          items={data.items}
          emptyText="강사가 승인한 정정 요청이 없어요"
          selectedId={selectedId}
          onSelect={setSelectedId}
          renderBadge={(review) =>
            review.status === 'RESOLVED' ? (
              <StatusBadge tone="success" label="정정 완료" />
            ) : (
              <StatusBadge tone="warning" label="정정 대기" />
            )
          }
        >
          {selected && (
            <AppealReviewDetail key={selected.id} review={selected}>
              {selected.status !== 'RESOLVED' && <CorrectionForm review={selected} onCorrected={reload} />}
            </AppealReviewDetail>
          )}
        </AppealReviewColumns>
      ) : (
        <AppealReviewStatus error={error} onRetry={reload} />
      )}
    </AdminLayout>
  )
}
