import { useState } from 'react'
import { useApiQuery } from '../../../api/useApiQuery'
import { SegmentedControl } from '../../../components/SegmentedControl'
import { StatusBadge } from '../../../components/StatusBadge'
import { AppealReviewColumns } from '../../appeal/AppealReviewColumns'
import { AppealReviewDetail } from '../../appeal/AppealReviewDetail'
import { AppealReviewStatus } from '../../appeal/AppealReviewStatus'
import styles from '../../appeal/appealReview.module.css'
import type { AppealReview, AppealStatus } from '../../appeal/types'
import { AdminLayout } from '../layout/AdminLayout'
import { fetchCorrections } from './api'
import { CorrectionForm } from './CorrectionForm'

const RESULTS = {
  WAITING_ADMIN_FIX: { label: '정정 대기', tone: 'warning' },
  RESOLVED: { label: '정정 완료', tone: 'success' },
  REJECTED: { label: '기존 점수 유지', tone: 'neutral' },
} as const

type Result = keyof typeof RESULTS

const FILTERS = [
  { value: 'ALL', label: '전체' },
  { value: 'WAITING_ADMIN_FIX', label: RESULTS.WAITING_ADMIN_FIX.label },
  { value: 'RESOLVED', label: RESULTS.RESOLVED.label },
  { value: 'REJECTED', label: RESULTS.REJECTED.label },
] as const satisfies readonly { value: Result | 'ALL'; label: string }[]

const isWaiting = ({ status }: { status: AppealStatus }) => status === 'WAITING_ADMIN_FIX'
const decidedTime = (review: AppealReview) => Date.parse(review.decision?.decided_at ?? '')

/** 정정 대기는 오래된 순으로 먼저, 처리가 끝난 신청은 최근 결정 순 */
function sortReviews(items: AppealReview[]): AppealReview[] {
  const done = items.filter((item) => !isWaiting(item)).sort((a, b) => decidedTime(b) - decidedTime(a))
  return [...items.filter(isWaiting), ...done]
}

/** 강사가 결정한 이의신청의 결과. 정정을 승인한 문항은 여기서 수정 */
export function QuestionCorrectionsPage() {
  const [version, setVersion] = useState(0)
  const [selectedId, setSelectedId] = useState<number>()
  const { data, error } = useApiQuery(`question-corrections:${version}`, fetchCorrections)
  const [filter, setFilter] = useState<Result | 'ALL'>('ALL')
  const reload = () => setVersion((prev) => prev + 1)
  const selected = data?.items.find((item) => item.id === selectedId)

  return (
    <AdminLayout activeMenu="contents">
      <header className={styles.toolbar}>
        <h1>이의신청 처리 결과</h1>
        {data && (
          <StatusBadge
            tone={data.waiting_count > 0 ? 'warning' : 'neutral'}
            label={`정정 대기 ${data.waiting_count}건`}
          />
        )}
        {data && <SegmentedControl label="결과" options={FILTERS} value={filter} onChange={setFilter} />}
      </header>
      {data ? (
        <AppealReviewColumns
          items={sortReviews(data.items).filter((item) => filter === 'ALL' || item.status === filter)}
          emptyText="해당하는 이의신청이 없어요"
          selectedId={selectedId}
          onSelect={setSelectedId}
          renderBadge={(review) => <StatusBadge {...RESULTS[review.status as Result]} />}
        >
          {selected && (
            <AppealReviewDetail key={selected.id} review={selected}>
              {isWaiting(selected) && <CorrectionForm review={selected} onCorrected={reload} />}
            </AppealReviewDetail>
          )}
        </AppealReviewColumns>
      ) : (
        <AppealReviewStatus error={error} onRetry={reload} />
      )}
    </AdminLayout>
  )
}
