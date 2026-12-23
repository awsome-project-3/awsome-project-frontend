// 백엔드 appeal 도메인 응답 형식 (app/domains/appeal/schemas.py)

export type AppealStatus = 'RECEIVED' | 'WAITING_INSTRUCTOR' | 'WAITING_ADMIN_FIX' | 'REJECTED' | 'RESOLVED'

export interface AppealDecision {
  /** APPROVE 정정 승인, REJECT 기존 점수 유지 */
  decision: 'APPROVE' | 'REJECT'
  reason: string
  corrected_label: number | null
  decided_at: string
}

/** POST /api/appeals 응답, GET /api/appeals/me 항목 */
export interface Appeal {
  id: number
  answer_id: number
  /** 신청한 문제가 있는 문제 풀이 */
  set_id: number
  question_id: number
  stem: string
  reason: string
  status: AppealStatus
  created_at: string
  decision: AppealDecision | null
}
