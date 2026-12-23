import { StatusBadge } from '../../components/StatusBadge'
import type { Appeal, AppealDecision } from './types'

/** 학생에게 보여 주는 최종 결과 */
export function AppealStatusBadge({ appeal: { decision, correction_rejection } }: { appeal: Appeal }) {
  if (!decision) return <StatusBadge tone="warning" label="강사 검토 중" />
  if (correction_rejection) return <StatusBadge tone="error" label="정정 거절" />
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
