import type { BlockReport, Conversation, QuestionScope, TutorMessage } from './types'

// 공통 HTTP 요청 코드(src/api)가 병합되면 교체할 임시 구현
async function request<T>(path: string, body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('access_token') ?? ''}`,
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.message ?? '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.')
  }
  return data as T
}

export const startConversation = (courseId: number) =>
  request<Conversation>('/tutor-conversations', { course_id: courseId })

export const getMessages = (conversationId: string) =>
  request<TutorMessage[]>(`/tutor-conversations/${conversationId}/messages`)

export const sendMessage = (conversationId: string, scope: QuestionScope, content: string) =>
  request<TutorMessage>(`/tutor-conversations/${conversationId}/messages`, { ...scope, content })

export const reportBlock = (eventId: number, reason: string) =>
  request<BlockReport>('/block-reports', { event_id: eventId, reason })

export const getBlockReport = (reportId: number) =>
  request<BlockReport>(`/block-reports/${reportId}`)
