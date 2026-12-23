import { StatusBadge } from '../../components/StatusBadge'
import type { Appeal, AppealDecision } from './types'

/** 학생에게 보여 주는 처리 상태. 강사가 승인해도 관리자가 확인해야 최종 결과 */
export function AppealStatusBadge({ appeal: { decision, status } }: { appeal: Appeal }) {
  if (!decision) return <StatusBadge tone="warning" label="강사 검토 중" />
  if (status === 'WAITING_ADMIN_FIX') return <StatusBadge tone="warning" label="관리자 확인 중" />
  if (status === 'ADMIN_REJECTED') return <StatusBadge tone="error" label="정정 거절" />
  return <DecisionBadge decision={decision} />
}

/** 강사의 결정 */
export function DecisionBadge({ decision: { decision } }: { decision: AppealDecision }) {
  return decision === 'APPROVE' ? (
    <StatusBadge tone="success" label="정정 승인" />
  ) : (
    <StatusBadge tone="neutral" label="기존 점수 유지" />
  )
}
