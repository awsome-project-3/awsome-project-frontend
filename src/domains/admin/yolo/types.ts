/** 백엔드 app/domains/yolo/schemas.py 응답 */

export type SeatState = 'SEATED' | 'AWAY' | 'UNKNOWN'
export type Health = 'OK' | 'CAMERA_ERROR' | 'INFERENCE_ERROR' | 'INFERENCE_DOWN' | 'DISCONNECTED'
/** 상태 이벤트의 health. 세션이 닫히면 종료 사유(SUBMITTED: 제출 완료, TIMED_OUT: 시간 종료)가 한 번 온다 */
export type EventHealth = Health | 'SUBMITTED' | 'TIMED_OUT'
/** 응시 중 파랑, 자리 비움(10초 이상) 빨강, 나머지 회색 */
export type DisplayState = 'IN_EXAM' | 'AWAY' | 'CAMERA_ERROR' | 'INFERENCE_DOWN' | 'DISCONNECTED'

export interface LiveSession {
  session_id: string
  user_id: number
  student_name: string
  student_email: string
  exam_id: number
  exam_title: string
  started_at: string
  expires_at: string
  display_state: DisplayState
  seat_state: SeatState
  health: Health
  away_seconds: number | null
  last_heartbeat_at: string | null
  last_inference_at: string | null
  model_version: string | null
  fps: number | null
  confidence: number | null
}

/** 표시 상태별 세션 수 */
export interface BoardSummary {
  total: number
  in_exam: number
  away: number
  camera_error: number
  inference_down: number
  disconnected: number
}

export interface CourseBoard {
  course_id: number
  course_title: string
  /** 이 과목의 상태별 집계(자리 비움 포함) */
  summary: BoardSummary
  sessions: LiveSession[]
}

export interface YoloBoard {
  server_time: string
  thresholds: { disconnect_seconds: number; inference_down_seconds: number; away_alert_seconds: number }
  summary: BoardSummary
  courses: CourseBoard[]
}

export interface YoloEvent {
  event_id: number
  session_id: string
  session_status: string
  student_name: string
  course_title: string
  exam_title: string
  seat_state: SeatState
  health: EventHealth
  occurred_at: string
  received_at: string
}
