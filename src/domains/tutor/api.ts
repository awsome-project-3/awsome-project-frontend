import { apiRequest } from '../../api/client'
import type { BlockReport, Conversation, SendMessageRequest, TutorAnswer, TutorMessage } from './types'

export function startConversation(courseId: number): Promise<Conversation> {
  return apiRequest('/tutor-conversations', { method: 'POST', body: { course_id: courseId } })
}

export function fetchMessages(conversationId: string, signal?: AbortSignal): Promise<TutorMessage[]> {
  return apiRequest(`/tutor-conversations/${conversationId}/messages`, { signal })
}

export function sendMessage(conversationId: string, payload: SendMessageRequest): Promise<TutorAnswer> {
  return apiRequest(`/tutor-conversations/${conversationId}/messages`, {
    method: 'POST',
    body: payload,
  })
}

/** 차단된 답변 신고. 백엔드 harness 도메인 API */
export function reportBlock(eventId: number, reason: string): Promise<BlockReport> {
  return apiRequest('/block-reports', { method: 'POST', body: { event_id: eventId, reason } })
}
