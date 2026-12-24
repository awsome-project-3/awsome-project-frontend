import { errorMessage } from '../../api/client'
import { chapterPractice } from './chapterPractice'
import styles from './practiceShortcuts.module.css'
import { usePracticeChapters } from './usePracticeChapters'
import { useStartPractice } from './useStartPractice'

/** 홈의 AI 질문 카드. 단원별 문제로 바로 이동 */
export function PracticeShortcuts({ userId }: { userId: number }) {
  const query = usePracticeChapters(userId)
  const { startingId, startError, start } = useStartPractice()

  if (query.status === 'loading') return <p className={styles.muted}>문제를 불러오고 있어요.</p>
  if (query.status === 'error') {
    return (
      <p className={styles.error} role="alert">
        {errorMessage(query.error)}
      </p>
    )
  }

  const { chapters, completed, sets } = query.data
  return (
    <>
      {startError && (
        <p className={styles.error} role="alert">
          {startError}
        </p>
      )}
      <ul className={styles.list}>
        {chapters.map((chapter) => {
          const isCompleted = completed.has(chapter.id)
          const { finished, isInProgress, label } = chapterPractice(sets, chapter.id)
          return (
            <li key={chapter.id} className={styles.item}>
              <div className={styles.text}>
                <p className={styles.title} title={chapter.title}>
                  {chapter.chapter_no}. {chapter.title}
                </p>
                <p className={styles.muted}>
                  {!isCompleted
                    ? '단원을 완료하면 풀 수 있어요.'
                    : finished
                      ? `최근 결과 ${finished.correct_count} / ${finished.total}`
                      : isInProgress
                        ? '푸는 중이에요.'
                        : '아직 풀지 않았어요.'}
                </p>
              </div>
              <button
                type="button"
                className={styles.button}
                disabled={!isCompleted || startingId !== null}
                aria-label={`${chapter.title} ${label}`}
                onClick={() => void start(chapter.id)}
              >
                {startingId === chapter.id ? '여는 중' : label}
              </button>
            </li>
          )
        })}
      </ul>
    </>
  )
}
