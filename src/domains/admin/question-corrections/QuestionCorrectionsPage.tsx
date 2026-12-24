import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { useApiQuery } from '../../../api/useApiQuery'
import { Button } from '../../../components/Button'
import { Card } from '../../../components/Card'
import { DataTable } from '../../../components/DataTable'
import { SegmentedControl } from '../../../components/SegmentedControl'
import { StatusBadge } from '../../../components/StatusBadge'
import { AppealReviewDetail } from '../../appeal/AppealReviewDetail'
import { AppealReviewStatus } from '../../appeal/AppealReviewStatus'
import styles from '../../appeal/appealReview.module.css'
import { formatDateTime } from '../../appeal/format'
import type { AppealReview } from '../../appeal/types'
import tableStyles from '../harness-events/harnessEvents.module.css'
import { AdminLayout } from '../layout/AdminLayout'
import { fetchCorrections } from './api'
import { CorrectionForm } from './CorrectionForm'
import { CorrectionSummary } from './CorrectionSummary'
import { getResult, RESULTS } from './results'
import type { Result } from './results'

const FILTERS = [
  { value: 'ALL', label: '전체' },
  { value: 'WAITING_ADMIN_FIX', label: RESULTS.WAITING_ADMIN_FIX.label },
  { value: 'RESOLVED', label: RESULTS.RESOLVED.label },
  { value: 'ADMIN_REJECTED', label: RESULTS.ADMIN_REJECTED.label },
  { value: 'REJECTED', label: RESULTS.REJECTED.label },
] as const satisfies readonly { value: Result | 'ALL'; label: string }[]

const isWaiting = (review: AppealReview) => getResult(review) === 'WAITING_ADMIN_FIX'
const decidedTime = (review: AppealReview) => Date.parse(review.decision?.decided_at ?? '')

interface Filter {
  result: Result | 'ALL'
  /** 빈 문자열이면 모든 단원 */
  chapter: string
}

interface CorrectionTableProps {
  reviews: AppealReview[]
  filter: Filter
  onFilter: (filter: Filter) => void
  onOpen: (id: number) => void
}

function CorrectionTable({ reviews, filter, onFilter, onOpen }: CorrectionTableProps) {
  const { result, chapter } = filter
  const chapters = [...new Set(reviews.map((review) => review.chapter_title))].sort()
  const rows = reviews
    .filter(
      (review) =>
        (result === 'ALL' || getResult(review) === result) && (!chapter || review.chapter_title === chapter),
    )
    .sort((a, b) => decidedTime(b) - decidedTime(a))

  return (
    <Card title="강사가 처리한 이의신청">
      <div className={tableStyles.filters}>
        <SegmentedControl label="결과" options={FILTERS} value={result} onChange={(value) => onFilter({ ...filter, result: value })} />
        <select aria-label="단원" value={chapter} onChange={(event) => onFilter({ ...filter, chapter: event.target.value })}>
          <option value="">모든 단원</option>
          {chapters.map((title) => (
            <option key={title}>{title}</option>
          ))}
        </select>
      </div>
      <DataTable
        label="이의신청 처리 결과"
        rows={rows}
        rowKey={(review) => String(review.id)}
        emptyText="해당하는 이의신청이 없어요"
        columns={[
          { key: 'time', header: '강사 결정', render: (r) => r.decision && formatDateTime(r.decision.decided_at) },
          { key: 'chapter', header: '단원', render: (r) => r.chapter_title },
          { key: 'student', header: '학생', render: (r) => r.student_name },
          {
            key: 'stem',
            header: '문항',
            width: '40%',
            render: (r) => <span className={styles.cellText}>{r.stem}</span>,
          },
          { key: 'result', header: '결과', render: (r) => <StatusBadge {...RESULTS[getResult(r)]} /> },
          {
            key: 'detail',
            header: '관리',
            render: (r) => <Button onClick={() => onOpen(r.id)}>{isWaiting(r) ? '검토' : '자세히'}</Button>,
          },
        ]}
      />
    </Card>
  )
}

/** 강사가 결정한 이의신청의 결과와 최종 승인, 거절. 상세를 볼 신청은 주소의 id로 구분 */
export function QuestionCorrectionsPage() {
  const [version, setVersion] = useState(0)
  const [params, setParams] = useSearchParams()
  // 상세를 보고 돌아와도 고른 조건 유지
  const [filter, setFilter] = useState<Filter>({ result: 'ALL', chapter: '' })
  const { data, error } = useApiQuery(`question-corrections:${version}`, fetchCorrections)
  const reload = () => setVersion((prev) => prev + 1)
  const opened = data?.items.find((item) => String(item.id) === params.get('id'))

  return (
    <AdminLayout activeMenu="contents">
      <header className={styles.toolbar}>
        <h1>이의신청 처리 결과</h1>
      </header>
      {!data && <AppealReviewStatus error={error} onRetry={reload} />}
      {data && !opened && (
        <div className={styles.stack}>
          <CorrectionSummary reviews={data.items} />
          <CorrectionTable
            reviews={data.items}
            filter={filter}
            onFilter={setFilter}
            onOpen={(id) => setParams({ id: String(id) })}
          />
        </div>
      )}
      {opened && (
        <div className={styles.stack}>
          <Button className={styles.back} onClick={() => setParams({})}>
            ‹ 목록으로
          </Button>
          <AppealReviewDetail key={opened.id} review={opened}>
            {isWaiting(opened) && <CorrectionForm review={opened} onDone={reload} />}
          </AppealReviewDetail>
        </div>
      )}
    </AdminLayout>
  )
}
