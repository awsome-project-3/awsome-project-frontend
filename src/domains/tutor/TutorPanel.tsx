import { useEffect, useRef } from 'react'
import { Button } from '../../components/Button'
import { Tag } from '../../components/Tag'
import { BlockedAnswer } from './BlockedAnswer'
import styles from './tutor.module.css'
import { TutorAnswer } from './TutorAnswer'
import type { TutorMessage } from './types'
import { useTutorConversation } from './useTutorConversation'

interface TutorPanelProps {
  courseId: number
  chapterId: number
  sectionId: number
  /** 화면에 보이는 섹션 번호. 예: "3.1" */
  sectionNo: string
  /** 모의시험 화면에서 true. 표시만 바꾸며 실제 차단은 서버가 응시 상태로 판단 */
  examMode?: boolean
}

export function TutorPanel(props: TutorPanelProps) {
  // 강의가 바뀌면 대화도 새로 시작
  return <Conversation key={props.courseId} {...props} />
}

function Conversation({ courseId, chapterId, sectionId, sectionNo, examMode }: TutorPanelProps) {
  const { entries, question, setQuestion, pending, error, send } = useTutorConversation(courseId, {
    chapter_id: chapterId,
    section_id: sectionId,
  })
  const list = useRef<HTMLDivElement>(null)

  // 긴 답변도 처음부터 읽도록 마지막 질문을 맨 위에 맞춤. 오류는 맨 아래에 표시되므로 끝으로 이동
  useEffect(() => {
    const box = list.current
    if (!box) return
    const lastQuestion = [...box.querySelectorAll<HTMLElement>('[data-question]')].at(-1)
    const top = error || !lastQuestion ? box.scrollHeight : lastQuestion.offsetTop - box.offsetTop
    box.scrollTo({ top })
  }, [entries, pending, error])

  return (
    <section className={styles.panel} aria-label="AI 튜터">
      <header>
        <h2>AI 튜터</h2>
        {examMode ? (
          <span className={styles.examBadge}>시험 모드</span>
        ) : (
          <Tag>지금 보는 곳: {sectionNo}</Tag>
        )}
      </header>

      <div className={styles.messages} ref={list} aria-live="polite">
        {!examMode && (
          <p className={styles.range}>
            검색 범위: 완료한 단원 + {sectionNo.split('.')[0]}단원 본문. 없으면 AWS 공식 문서
          </p>
        )}
        {entries.length === 0 && !pending && (
          <p className={styles.empty}>
            {examMode
              ? '시험 중에는 정답과 풀이를 알려 드릴 수 없어요.'
              : '공부하다 궁금한 점을 물어보세요.'}
          </p>
        )}
        {entries.map((entry) =>
          entry.role === 'USER' ? (
            <p key={entry.key} className={styles.question} data-question>
              {entry.content}
            </p>
          ) : entry.harness_result === 'BLOCKED' ? (
            <BlockedAnswer key={entry.key} message={entry as TutorMessage} />
          ) : (
            <TutorAnswer key={entry.key} content={entry.content} source={entry.answer_source} />
          ),
        )}
        {pending && <p className={styles.pending}>자료를 찾아 답변을 작성하고 있어요</p>}
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
      </div>

      <form
        className={styles.input}
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
      >
        <textarea
          aria-label="질문"
          placeholder="질문을 입력하세요"
          rows={1}
          maxLength={2000}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => {
            // 한글 조합 중 Enter는 글자 확정이므로 전송하지 않음
            if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              send()
            }
          }}
        />
        <Button type="submit" variant="primary" disabled={pending || !question.trim()}>
          전송
        </Button>
      </form>
    </section>
  )
}
