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
}

/** POST /api/tutor-conversations/{id}/messages 응답 */
export interface TutorAnswer extends TutorMessage {
  harness_event_id: number | null
  rule_code: string | null
}

export interface SendMessageRequest {
  chapter_id: number
  section_id: number
  content: string
}

/** POST /api/block-reports 응답 */
export interface BlockReport {
  id: number
  event_id: number
  reason: string
  status: string
  created_at: string
}
