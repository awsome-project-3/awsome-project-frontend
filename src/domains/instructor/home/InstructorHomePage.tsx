import { useState } from 'react'
import { Link } from 'react-router'
import { Card } from '../../../components/Card'
import { DataTable } from '../../../components/DataTable'
import { AppealReviewStatus } from '../../appeal/AppealReviewStatus'
import styles from '../../appeal/appealReview.module.css'
import { formatDuration } from '../../appeal/format'
import type { AppealReview } from '../../appeal/types'
import { DecisionTable } from '../appeals/DecisionTable'
import { useAppealReviews } from '../appeals/useAppealReviews'
import { InstructorLayout } from '../layout/InstructorLayout'
import { summarize } from './summary'

/** 대시보드 표에 표시할 최대 행 수 */
const ROWS = 5

function Stats({ items }: { items: [label: string, value: string][] }) {
  return (
    <dl className={styles.stats}>
      {items.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function Dashboard({ waiting, decided }: { waiting: AppealReview[]; decided: AppealReview[] }) {
  const [now] = useState(() => Date.now())
  const { today, averageMs, recent } = summarize(decided, now)

  return (
    <div className={styles.stack}>
      <Card title="처리 현황">
        <Stats
          items={[
            ['검토 대기', `${waiting.length}건`],
            ['오늘 처리', `${today}건`],
            ['평균 처리 시간', averageMs === null ? '-' : formatDuration(averageMs)],
          ]}
        />
      </Card>
      <Card title="이의신청 처리 결과" action={<span className={styles.caption}>건수는 최근 7일</span>}>
        <Stats
          items={[
            ['정정 승인', `${recent.approved}건`],
            ['기존 점수 유지', `${recent.kept}건`],
            ['문항 정정 대기', `${recent.waitingFix}건`],
            ['문항 정정 완료', `${recent.fixed}건`],
            ['문항 정정 거절', `${recent.refused}건`],
          ]}
        />
        <DecisionTable label="최근 처리한 이의신청" reviews={decided.slice(0, ROWS)} />
      </Card>
      <Card title="검토할 이의신청" action={<Link to="/instructor/appeals">전체 보기</Link>}>
        <DataTable
          label="검토할 이의신청"
          rows={waiting.slice(0, ROWS)}
          rowKey={(review) => String(review.id)}
          emptyText="검토할 이의신청이 없어요"
          columns={[
            { key: 'time', header: '대기 시간', render: (r) => formatDuration(now - Date.parse(r.created_at)) },
            { key: 'stem', header: '문항', width: '40%', render: (r) => <span className={styles.cellText}>{r.stem}</span> },
            { key: 'chapter', header: '단원', render: (r) => r.chapter_title },
            { key: 'student', header: '학생', render: (r) => r.student_name },
            { key: 'review', header: '관리', render: (r) => <Link to={`/instructor/appeals?id=${r.id}`}>검토하기</Link> },
          ]}
        />
      </Card>
    </div>
  )
}

/** 강사 로그인 후 첫 화면 */
export function InstructorHomePage() {
  const { waiting, decided, error, reload } = useAppealReviews()
  return (
    <InstructorLayout>
      <header className={styles.toolbar}>
        <h1>강사 대시보드</h1>
      </header>
      {waiting && decided ? (
        <Dashboard waiting={waiting} decided={decided} />
      ) : (
        <AppealReviewStatus error={error} onRetry={reload} />
      )}
    </InstructorLayout>
  )
}
