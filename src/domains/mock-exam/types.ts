/** 백엔드 app/domains/exam/schemas.py 응답 */

export type SeatState = 'SEATED' | 'AWAY' | 'UNKNOWN'
export type CameraStatus = 'OK' | 'OFF' | 'PERMISSION_DENIED' | 'ERROR'
export type ReportedHealth = 'OK' | 'CAMERA_ERROR' | 'INFERENCE_ERROR'
export type SessionStatus = 'IN_PROGRESS' | 'SUBMITTED' | 'TIMED_OUT'
export type ClosedStatus = Exclude<SessionStatus, 'IN_PROGRESS'>

export interface LastResult {
  session_id: string
  status: ClosedStatus
  score: number
  passed: boolean
  ended_at: string
}

export interface ExamListItem {
  exam_id: number
  course_id: number
  course_title: string
  title: string
  question_count: number
  time_limit_min: number
  /** 강의를 모두 수강했는지. false면 응시 시작 API가 403 EXAM_COURSE_NOT_COMPLETED */
  course_completed: boolean
  in_progress_session_id: string | null
  /** 끝난 응시 중 최고 점수(0~100). 끝난 응시가 없으면 null */
  best_score: number | null
  last_result: LastResult | null
}

export interface CameraCheck {
  camera_status: CameraStatus
  seat_state: SeatState
  model_version: string
  checked_at: string
}

export interface StartedSession {
  session_id: string
  exam_id: number
  status: 'IN_PROGRESS'
  started_at: string
  expires_at: string
  time_limit_min: number
}

export interface ExamOption {
  option_id: number
  label: string
  body: string
}

export interface ExamQuestion {
  question_id: number
  question_no: number
  stem: string
  select_count: number
  options: ExamOption[]
}

export interface SavedAnswer {
  question_id: number
  option_ids: number[]
}

export interface ExamSessionDetail {
  session_id: string
  exam_id: number
  exam_title: string
  status: SessionStatus
  started_at: string
  expires_at: string
  server_time: string
  remaining_seconds: number
  questions: ExamQuestion[]
  answers: SavedAnswer[]
}

export interface AnswerSaved {
  question_id: number
  option_ids: number[]
  answered_count: number
}

export interface ResultSummary {
  session_id: string
  exam_id: number
  status: ClosedStatus
  started_at: string
  ended_at: string
  score: number
  correct_count: number
  scored_count: number
  pass_score: number
  passed: boolean
}

export interface ResultQuestion {
  question_id: number
  question_no: number
  stem: string
  is_scored: boolean
  /** explanation은 선택지별 해설(없으면 null) */
  options: (ExamOption & { is_correct: boolean; explanation: string | null })[]
  selected_option_ids: number[]
  is_correct: boolean
}

export interface ExamResult extends ResultSummary {
  exam_title: string
  questions: ResultQuestion[]
}

export interface HeartbeatBody {
  seat_state: SeatState
  health: ReportedHealth
  model_version: string
  fps: number | null
  confidence: number | null
  last_inference_at: string | null
  sent_at: string
}

export interface StateEventBody {
  seat_state: SeatState
  health: ReportedHealth
  occurred_at: string
  sent_at: string
}
