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
  // 답변을 받은 직후에만 있음. 대화 기록 조회 응답에는 없음
  harness_event_id?: number | null
  rule_code?: string | null
}

export interface QuestionScope {
  chapter_id: number
  section_id: number
}

export interface BlockReport {
  id: number
  event_id: number
  reason: string
  status: string
  created_at: string
  decision: {
    decision: 'KEEP_BLOCK' | 'CONFIRM_FALSE_POSITIVE'
    reason: string
    decided_at: string
  } | null
}
