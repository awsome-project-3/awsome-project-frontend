export type AuditAction =
  | 'RULE_CREATED'
  | 'RULE_UPDATED'
  | 'BLOCK_KEPT'
  | 'FALSE_POSITIVE_CONFIRMED'
  | 'APPEAL_APPROVED'
  | 'APPEAL_REJECTED'
  | 'QUESTION_CORRECTED'
  | 'CORRECTION_REJECTED'

export interface AiUsage {
  feature: string
  model: string
  request_count: number
}

export interface CostSummary {
  /** 소수점 오차를 막기 위해 서버가 문자열로 보냄. 단위는 달러 */
  today_usd: string
  month_usd: string
  month_budget_usd: string
  month_forecast_usd: string
  recorded_from: string | null
}

export interface AuditItem {
  action: AuditAction
  /** 규칙 코드 또는 신고·이의신청·문제 번호 */
  target: string
  actor_name: string | null
  occurred_at: string
}

/** GET /api/admin/audit-logs 응답 항목 */
export interface AuditLog extends AuditItem {
  reason: string | null
  /** 규칙 변경과 문제 정정에만 있음 */
  before_value: unknown
  after_value: unknown
}

export interface Dashboard {
  generated_at: string
  learners: { active_today: number; total: number }
  ai_usage: AiUsage[]
  cost: CostSummary
  harness: {
    blocked_today: number
    false_positive_today: number
    enabled_rules: number
    total_rules: number
    blocked_30d: number
    false_positive_30d: number
  }
  waiting: { block_reports: number; question_corrections: number }
  audit_logs: AuditItem[]
}
