import { apiRequest } from '../../api/client'
import type {
  AnswerSaved,
  CameraCheck,
  ExamListItem,
  ExamResult,
  ExamSessionDetail,
  HeartbeatBody,
  ResultSummary,
  StartedSession,
  StateEventBody,
} from './types'

export function fetchExams(signal?: AbortSignal): Promise<{ exams: ExamListItem[] }> {
  return apiRequest('/exams', { signal })
}

export function startExamSession(examId: number, cameraCheck: CameraCheck): Promise<StartedSession> {
  return apiRequest(`/exams/${examId}/sessions`, { method: 'POST', body: { camera_check: cameraCheck } })
}

export function fetchExamSession(sessionId: string, signal?: AbortSignal): Promise<ExamSessionDetail> {
  return apiRequest(`/exam-sessions/${sessionId}`, { signal })
}

/** 문항 하나의 답 저장. 빈 목록이면 답을 지움 */
export function saveAnswer(sessionId: string, questionId: number, optionIds: number[]): Promise<AnswerSaved> {
  return apiRequest(`/exam-sessions/${sessionId}/answers`, {
    method: 'PATCH',
    body: { question_id: questionId, option_ids: optionIds },
  })
}

export function submitExamSession(sessionId: string): Promise<ResultSummary> {
  return apiRequest(`/exam-sessions/${sessionId}/submit`, { method: 'POST' })
}

export function fetchExamResult(sessionId: string, signal?: AbortSignal): Promise<ExamResult> {
  return apiRequest(`/exam-sessions/${sessionId}/result`, { signal })
}

export function sendHeartbeat(sessionId: string, body: HeartbeatBody): Promise<void> {
  return apiRequest(`/exam-sessions/${sessionId}/yolo-heartbeats`, { method: 'POST', body })
}

export function sendStateEvent(sessionId: string, body: StateEventBody): Promise<void> {
  return apiRequest(`/exam-sessions/${sessionId}/yolo-events`, { method: 'POST', body })
}
