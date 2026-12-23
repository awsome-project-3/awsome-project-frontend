import { Link } from 'react-router'
import { DataTable } from '../../../components/DataTable'
import { DecisionBadge } from '../../appeal/AppealStatusBadge'
import styles from '../../appeal/appealReview.module.css'
import { formatDateTime } from '../../appeal/format'
import type { AppealReview, AppealStatus } from '../../appeal/types'

/** 정정을 승인한 뒤 관리자가 문항을 고쳤는지 표시 */
const CORRECTION_LABELS: Partial<Record<AppealStatus, string>> = {
  WAITING_ADMIN_FIX: '관리자 대기',
  RESOLVED: '완료',
  ADMIN_REJECTED: '관리자 거절',
}

/** 결정한 이의신청. 최근 결정 먼저 */
export function DecisionTable({ label, reviews }: { label: string; reviews: AppealReview[] }) {
  return (
    <DataTable
      label={label}
      rows={reviews}
      rowKey={(review) => String(review.id)}
      emptyText="아직 처리한 이의신청이 없어요"
      columns={[
        { key: 'time', header: '처리 시각', render: (r) => r.decision && formatDateTime(r.decision.decided_at) },
        { key: 'stem', header: '문항', width: '30%', render: (r) => <span className={styles.cellText}>{r.stem}</span> },
        { key: 'student', header: '학생', render: (r) => r.student_name },
        { key: 'decision', header: '결정', render: (r) => r.decision && <DecisionBadge decision={r.decision} /> },
        {
          key: 'reason',
          header: '사유',
          width: '30%',
          render: (r) => <span className={styles.cellText}>{r.decision?.reason}</span>,
        },
        { key: 'correction', header: '문항 정정', render: (r) => CORRECTION_LABELS[r.status] ?? '-' },
        { key: 'detail', header: '내용', render: (r) => <Link to={`/instructor/appeals?id=${r.id}`}>보기</Link> },
      ]}
    />
  )
}
