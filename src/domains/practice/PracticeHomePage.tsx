import { Link } from 'react-router'
import { errorMessage } from '../../api/client'
import { Button } from '../../components/Button'
import { useCurrentUser } from '../auth/useCurrentUser'
import { StudyLayout } from '../study/layout/StudyLayout'
import { chapterPractice } from './chapterPractice'
import styles from './practice.module.css'
import { usePracticeChapters } from './usePracticeChapters'
import { useStartPractice } from './useStartPractice'

const formatDate = (value: string) => new Date(value).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul' })

/** 단원 선택. 완료한 단원만 문제를 풀 수 있음 */
export function PracticeHomePage() {
  const user = useCurrentUser()
  const query = usePracticeChapters(user.id)
  const { startingId, startError, start } = useStartPractice()

  return (
    <StudyLayout activeMenu="ai-question">
      <h1 className={styles.title}>AI가 질문하기</h1>
      <p className={styles.lead}>학습을 완료한 단원을 골라 문제를 풀어 보세요.</p>
      {startError && (
        <p className={styles.error} role="alert">
          {startError}
        </p>
      )}
      {query.data?.chapters.length === 0 && <p className={styles.status}>수강 중인 강의가 없어요.</p>}
      {query.status === 'loading' && <p className={styles.status}>단원을 불러오고 있어요.</p>}
      {query.status === 'error' && (
        <p className={styles.error} role="alert">
          {errorMessage(query.error)}
        </p>
      )}
      {query.data && (
        <ul className={styles.chapters}>
          {query.data.chapters.map((chapter) => {
            const isCompleted = query.data.completed.has(chapter.id)
            const { finished, label } = chapterPractice(query.data.sets, chapter.id)
            return (
              <li key={chapter.id} className={styles.chapter}>
                <div>
                  <h2 className={styles.chapterTitle}>
                    {chapter.chapter_no}. {chapter.title}
                  </h2>
                  <p className={styles.muted}>
                    {isCompleted ? '학습 완료' : '단원의 모든 섹션을 완료하면 풀 수 있어요.'}
                    {finished?.finished_at && (
                      <>
                        {' '}
                        · 최근 결과 {finished.correct_count} / {finished.total} ({formatDate(finished.finished_at)}){' '}
                        <Link to={`/practice/sets/${finished.id}`} aria-label={`${chapter.title} 최근 결과 보기`}>
                          결과 보기
                        </Link>
                      </>
                    )}
                  </p>
                </div>
                <Button
                  variant="primary"
                  disabled={!isCompleted || startingId !== null}
                  aria-label={`${chapter.title} ${label}`}
                  onClick={() => void start(chapter.id)}
                >
                  {startingId === chapter.id ? '여는 중' : label}
                </Button>
              </li>
            )
          })}
        </ul>
      )}
    </StudyLayout>
  )
}
