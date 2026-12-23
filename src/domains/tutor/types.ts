// 백엔드 tutor·harness 도메인 요청·응답 형식
// (app/domains/tutor/schemas.py, app/domains/harness/schemas.py)

export interface Conversation {
  id: string
  course_id: number
  mode: 'LEARNING' | 'EXAM'
  created_at: string
}

export interface TutorMessage {
  id: number
  role: 'USER' | 'ASSISTANT'
  content: string
  harness_result: 'PASSED' | 'BLOCKED'
  created_at: string
  /** 답변에 인용한 자료의 출처. 인용이 없으면 null */
  answer_source?: 'MATERIAL' | 'AWS_DOCS' | null
  // 차단된 답변에만 있음
  harness_event_id?: number | null
  rule_code?: string | null
  /** 이미 신고한 차단의 신고 ID */
  block_report_id?: number | null
}

export interface SendMessageRequest {
  chapter_id: number
  section_id: number
  content: string
}

/** POST /api/block-reports, GET /api/block-reports/{id} 응답 */
export interface BlockReport {
  id: number
  event_id: number
  reason: string
  status: string
  created_at: string
  /** 관리자 결정. 결정 전에는 null */
  decision: {
    decision: 'KEEP_BLOCK' | 'CONFIRM_FALSE_POSITIVE'
    reason: string
    decided_at: string
    /** 오탐 확정 후 다시 만든 답변의 상태. 차단 유지면 null */
    answer_status?: 'READY' | 'AFTER_EXAM' | 'BLOCKED_AGAIN' | null
    /** READY일 때만 있음 */
    answer?: string | null
    answer_source?: TutorMessage['answer_source']
  } | null
}
