// 백엔드 harness 도메인 응답 형식 (app/domains/harness/schemas.py)

export type Decision = 'KEEP_BLOCK' | 'CONFIRM_FALSE_POSITIVE'

export interface HarnessEvent {
  id: number
  occurred_at: string
  context: 'LEARNING' | 'EXAM'
  rule_code: string
  rule_description: string
  student_nickname: string
  course_title: string
  question: string
  /** 학생이 신고하지 않았으면 null */
  report: {
    id: number
    reason: string
    created_at: string
    /** 결정 전에는 null */
    decision: {
      decision: Decision
      reason: string
      decided_at: string
      /** 오탐 확정 후 다시 만든 답변의 상태. 차단 유지면 null */
      answer_status: 'READY' | 'AFTER_EXAM' | 'BLOCKED_AGAIN' | null
      answer: string | null
    } | null
  } | null
}

export type EventResult = 'WAITING' | 'FALSE_POSITIVE' | 'KEPT'
