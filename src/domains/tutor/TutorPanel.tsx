import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { Button } from '../../components/Button'
import { BlockReportForm } from './BlockReportForm'
import { TutorAnswer } from './TutorAnswer'
import { TutorResizer } from './TutorResizer'
import styles from './tutor.module.css'
import { useReportNotice } from './useReportNotice'
import { useTutorConversation } from './useTutorConversation'

/** 튜터가 쓰는 섹션 정보. 학습하기의 섹션 본문 응답을 그대로 전달 */
export interface TutorSection {
  id: number
  course_id: number
  chapter_id: number
  chapter_no: number
  chapter_title: string
  task: string
}

interface TutorPanelProps {
  userId: number
  /** 지금 보고 있는 섹션. 질문 범위와 안내 문구에 사용 */
  section: TutorSection
}

const MAX_LENGTH = 2000
const RETELL_PROMPT = '방금 설명을 예시 상황으로 다시 설명해 줘'

export function TutorPanel({ userId, section }: TutorPanelProps) {
  const { messages, loadingHistory, sending, error, send } = useTutorConversation(userId, section.course_id)
  const { unseen, update, markSeen } = useReportNotice()
  const [input, setInput] = useState('')
  const listRef = useRef<HTMLDivElement>(null)
  const panelRef = useRef<HTMLElement>(null)

  // 스크롤 전에는 헤더 아래에서, 스크롤 후에는 화면 위쪽 24px에서 시작
  useEffect(() => {
    function updateTop() {
      const panel = panelRef.current
      if (!panel) return
      const top = Math.max(panel.getBoundingClientRect().top, 24)
      panel.style.setProperty('--panel-top', `${top}px`)
    }
    updateTop()
    window.addEventListener('scroll', updateTop, { passive: true })
    window.addEventListener('resize', updateTop)
    return () => {
      window.removeEventListener('scroll', updateTop)
      window.removeEventListener('resize', updateTop)
    }
  }, [])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, sending])

  function showReport() {
    const [report] = unseen
    markSeen(report)
    const list = listRef.current
    const answer = list?.querySelector<HTMLElement>(`[data-event-id="${report.event_id}"]`)
    // 차단된 답변 바로 앞에 있는 질문부터 보이도록 이동
    const question = answer?.previousElementSibling ?? answer
    if (list && question instanceof HTMLElement) {
      list.scrollTo({ top: question.offsetTop - list.offsetTop, behavior: 'smooth' })
    }
  }

  async function submit(content: string) {
    const text = content.trim()
    if (!text || sending) return
    setInput('')
    const ok = await send(text, { chapter_id: section.chapter_id, section_id: section.id })
    if (!ok) setInput(text)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void submit(input)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      void submit(input)
    }
  }

  const lastMessage = messages.at(-1)
  const canRetell = !sending && lastMessage?.role === 'ASSISTANT' && lastMessage.harness_result === 'PASSED'

  // 이어서 누르면 직전 질문에 주제가 없어 자료를 찾지 못하므로 새 질문을 할 때까지 비활성
  const retold = messages.findLast((message) => message.role === 'USER')?.content === RETELL_PROMPT

  return (
    <aside className={styles.panel} aria-label="AI 튜터" ref={panelRef}>
      <TutorResizer />
      <div className={styles.head}>
        <h2>AI 튜터</h2>
        <span className={styles.badge}>지금 보는 중: {section.task}</span>
      </div>
      <p className={styles.scope}>
        검색 범위: 완료한 단원 + 현재 단원 {section.chapter_no}. {section.chapter_title}. 없으면 AWS 공식 문서
      </p>

      {unseen.length > 0 && (
        <div className={styles.notice} role="status">
          <span>신고한 질문{unseen.length > 1 && ` ${unseen.length}건`}의 검토가 끝났어요</span>
          <button type="button" className={styles.chip} onClick={showReport}>
            결과 보기
          </button>
        </div>
      )}

      <div className={styles.messages} ref={listRef} aria-live="polite">
        {loadingHistory && <p className={styles.empty}>대화 기록을 불러오고 있어요</p>}
        {!loadingHistory && messages.length === 0 && (
          <p className={styles.empty}>지금 보고 있는 섹션에서 궁금한 점을 질문해 보세요.</p>
        )}
        {messages.map((message) =>
          message.role === 'USER' ? (
            <div key={message.id} className={`${styles.bubble} ${styles.user} ${message.pending ? styles.pending : ''}`}>
              {message.content}
            </div>
          ) : (
            <div
              key={message.id}
              data-event-id={message.harness_event_id}
              className={`${styles.bubble} ${styles.assistant} ${message.harness_result === 'BLOCKED' ? styles.blocked : ''}`}
            >
              <TutorAnswer content={message.content} source={message.answer_source} />
              {message.harness_result === 'BLOCKED' && message.harness_event_id && (
                <BlockReportForm
                  eventId={message.harness_event_id}
                  reportId={message.block_report_id}
                  onUpdate={update}
                  onSeen={markSeen}
                />
              )}
            </div>
          ),
        )}
        {sending && <div className={`${styles.bubble} ${styles.assistant} ${styles.typing}`}>답변을 작성하고 있어요</div>}
        {canRetell && (
          <button type="button" className={styles.chip} disabled={retold} onClick={() => void submit(RETELL_PROMPT)}>
            예시 상황으로 다시 설명
          </button>
        )}
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <form className={styles.input} onSubmit={handleSubmit}>
        <textarea
          rows={1}
          maxLength={MAX_LENGTH}
          placeholder="질문을 입력해 주세요"
          aria-label="질문"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <Button type="submit" variant="primary" disabled={sending || !input.trim()}>
          전송
        </Button>
      </form>
    </aside>
  )
}
