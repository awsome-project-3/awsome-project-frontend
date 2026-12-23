// 백엔드 appeal 도메인 응답 형식 (app/domains/appeal/schemas.py)

export type AppealStatus = 'RECEIVED' | 'WAITING_INSTRUCTOR' | 'WAITING_ADMIN_FIX' | 'REJECTED' | 'RESOLVED' | 'ADMIN_REJECTED'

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
  /** 강사가 승인한 정정을 관리자가 거절한 결과 */
  correction_rejection: { reason: string; rejected_at: string } | null
}

/** GET /api/appeals, GET /api/appeals/corrections 항목. 강사와 관리자가 검토할 때 보는 정보 포함 */
export interface AppealReview extends Appeal {
  student_name: string
  chapter_title: string
  options: { id: number; label: number; body: string; is_correct: boolean; explanation: string | null }[]
  selected_option_id: number
  /** 신청한 답의 현재 채점 결과 */
  is_answer_correct: boolean
  /** AI 재평가 의견. 만들지 못했으면 null */
  ai_reeval_summary: string | null
}

/** 관리자 확인까지 끝나 결과가 더 바뀌지 않는 신청 */
export const isFinished = ({ status }: Appeal) =>
  status === 'RESOLVED' || status === 'REJECTED' || status === 'ADMIN_REJECTED'

export interface AppealReviewList {
  waiting_count: number
  items: AppealReview[]
}
