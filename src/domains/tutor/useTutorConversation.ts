import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, errorMessage } from '../../api/client'
import * as tutorApi from './api'
import { clearConversationId, loadConversationId, saveConversationId } from './tutorStorage'
import type { SendMessageRequest, TutorMessage } from './types'

export type ChatMessage = TutorMessage & {
  /** 차단 신고에 쓰는 이벤트 ID. 방금 받은 차단 답변에만 있음 */
  harness_event_id?: number | null
  pending?: boolean
}

type Scope = Omit<SendMessageRequest, 'content'>

const STALE_CONVERSATION = new Set(['TUTOR_CONVERSATION_NOT_FOUND', 'TUTOR_CONVERSATION_FORBIDDEN'])

function isStaleConversation(error: unknown): boolean {
  return error instanceof ApiError && (STALE_CONVERSATION.has(error.code) || error.status === 404)
}

/** 강의별 튜터 대화. 대화 목록 API가 없어 대화 ID는 브라우저에 보관 */
export function useTutorConversation(userId: number, courseId: number) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [loadingHistory, setLoadingHistory] = useState(() => loadConversationId(userId, courseId) !== null)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const conversationId = useRef<string | null>(loadConversationId(userId, courseId))
  const tempId = useRef(-1)

  useEffect(() => {
    const id = loadConversationId(userId, courseId)
    conversationId.current = id
    if (!id) return
    const controller = new AbortController()
    tutorApi
      .fetchMessages(id, controller.signal)
      .then(setMessages)
      .catch((err: unknown) => {
        if (controller.signal.aborted) return
        if (isStaleConversation(err)) {
          clearConversationId(userId, courseId)
          conversationId.current = null
        } else {
          setError(errorMessage(err))
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingHistory(false)
      })
    return () => controller.abort()
  }, [userId, courseId])

  const ensureConversation = useCallback(async () => {
    if (conversationId.current) return conversationId.current
    const conversation = await tutorApi.startConversation(courseId)
    saveConversationId(userId, courseId, conversation.id)
    conversationId.current = conversation.id
    return conversation.id
  }, [userId, courseId])

  /** 질문 전송. 실패하면 false를 돌려주어 입력창 내용을 유지 */
  const send = useCallback(
    async (content: string, scope: Scope): Promise<boolean> => {
      const optimistic: ChatMessage = {
        id: tempId.current--,
        role: 'USER',
        content,
        harness_result: 'PASSED',
        created_at: new Date().toISOString(),
        pending: true,
      }
      setMessages((prev) => [...prev, optimistic])
      setSending(true)
      setError(null)

      const payload = { ...scope, content }
      try {
        let answer
        try {
          answer = await tutorApi.sendMessage(await ensureConversation(), payload)
        } catch (err) {
          // 저장해 둔 대화가 삭제됐거나 다른 계정의 것이면 새 대화로 한 번 재시도
          if (!isStaleConversation(err)) throw err
          clearConversationId(userId, courseId)
          conversationId.current = null
          answer = await tutorApi.sendMessage(await ensureConversation(), payload)
        }
        setMessages((prev) => [
          ...prev.map((m) => (m.id === optimistic.id ? { ...m, pending: false } : m)),
          answer,
        ])
        return true
      } catch (err) {
        // 답변 실패 시 서버도 질문을 저장하지 않음
        setMessages((prev) => prev.filter((m) => m.id !== optimistic.id))
        setError(errorMessage(err))
        return false
      } finally {
        setSending(false)
      }
    },
    [ensureConversation, userId, courseId],
  )

  return { messages, loadingHistory, sending, error, send }
}
