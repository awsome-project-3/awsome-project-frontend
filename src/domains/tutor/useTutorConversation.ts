import { useEffect, useRef, useState } from 'react'
import { getMessages, sendMessage, startConversation } from './api'
import type { QuestionScope, TutorMessage } from './types'

type Entry = Pick<TutorMessage, 'role' | 'content'> & Partial<TutorMessage> & { key: string }

export function useTutorConversation(courseId: number, scope: QuestionScope) {
  const storageKey = `tutor-conversation-${courseId}`
  const [entries, setEntries] = useState<Entry[]>([])
  const [question, setQuestion] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')
  const conversationId = useRef<string | null>(null)

  // 새로고침하거나 다른 화면에 다녀와도 하던 대화를 이어서 표시
  useEffect(() => {
    const saved = sessionStorage.getItem(storageKey)
    if (!saved) return
    let ignore = false
    getMessages(saved)
      .then((messages) => {
        if (ignore || conversationId.current) return
        conversationId.current = saved
        setEntries(messages.map((message) => ({ ...message, key: `m${message.id}` })))
      })
      .catch(() => {
        // 불러오지 못하면 다음 질문에서 새 대화로 시작
      })
    return () => {
      ignore = true
    }
  }, [storageKey])

  async function send() {
    const content = question.trim()
    if (!content || pending) return
    const key = crypto.randomUUID()
    setEntries((current) => [...current, { key, role: 'USER', content }])
    setQuestion('')
    setError('')
    setPending(true)
    try {
      if (!conversationId.current) {
        conversationId.current = (await startConversation(courseId)).id
        sessionStorage.setItem(storageKey, conversationId.current)
      }
      const answer = await sendMessage(conversationId.current, scope, content)
      setEntries((current) => [...current, { ...answer, key: `m${answer.id}` }])
    } catch (caught) {
      // 실패한 질문은 서버에 저장되지 않으므로 입력창으로 되돌림
      setEntries((current) => current.filter((entry) => entry.key !== key))
      setQuestion((typed) => typed || content)
      setError((caught as Error).message)
    } finally {
      setPending(false)
    }
  }

  return { entries, question, setQuestion, pending, error, send }
}
