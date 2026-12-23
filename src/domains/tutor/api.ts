import { apiRequest } from '../../api/client'
import type { BlockReport, Conversation, SendMessageRequest, TutorMessage } from './types'

export function startConversation(courseId: number): Promise<Conversation> {
  return apiRequest('/tutor-conversations', { method: 'POST', body: { course_id: courseId } })
}

export function fetchMessages(conversationId: string, signal?: AbortSignal): Promise<TutorMessage[]> {
  return apiRequest(`/tutor-conversations/${conversationId}/messages`, { signal })
}

export function sendMessage(conversationId: string, payload: SendMessageRequest): Promise<TutorMessage> {
  return apiRequest(`/tutor-conversations/${conversationId}/messages`, {
    method: 'POST',
    body: payload,
  })
}

/** 차단된 답변 신고. 백엔드 harness 도메인 API */
export function reportBlock(eventId: number, reason: string): Promise<BlockReport> {
  return apiRequest('/block-reports', { method: 'POST', body: { event_id: eventId, reason } })
}

/** 신고 결과 조회. 관리자가 결정하면 decision에 결과가 담김 */
export function fetchBlockReport(reportId: number): Promise<BlockReport> {
  return apiRequest(`/block-reports/${reportId}`)
}
