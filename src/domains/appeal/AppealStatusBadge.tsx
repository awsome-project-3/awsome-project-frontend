import { StatusBadge } from '../../components/StatusBadge'
import type { Appeal } from './types'

export function AppealStatusBadge({ appeal: { decision } }: { appeal: Appeal }) {
  if (!decision) return <StatusBadge tone="warning" label="강사 검토 중" />
  return decision.decision === 'APPROVE' ? (
    <StatusBadge tone="success" label="정정 승인" />
  ) : (
    <StatusBadge tone="neutral" label="기존 점수 유지" />
  )
}
