import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { errorMessage } from '../../api/client'
import { useApiQuery } from '../../api/useApiQuery'
import { Button } from '../../components/Button'
import { useCurrentUser } from '../auth/useCurrentUser'
import { fetchCourseChapters, fetchCourseProgress, fetchMyEnrollments } from '../study/api'
import { StudyLayout } from '../study/layout/StudyLayout'
import { fetchLatestPracticeSets, startPracticeSet } from './api'
import styles from './practice.module.css'
import type { PracticeSetSummary } from './types'

const formatDate = (value: string) => new Date(value).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul' })

/** 단원 선택. 완료한 단원만 문제를 풀 수 있음 */
export function PracticeHomePage() {
  const navigate = useNavigate()
  const user = useCurrentUser()
  const query = useApiQuery(`practice-chapters:${user.id}`, async (signal) => {
    // 수강 과정이 하나라 가장 최근에 신청한 강의 기준
    const courseId = (await fetchMyEnrollments(signal)).items[0]?.course_id
    if (courseId === undefined) {
      return { chapters: [], completed: new Set<number>(), sets: [] as PracticeSetSummary[] }
    }
    const [course, progress, sets] = await Promise.all([
      fetchCourseChapters(courseId, signal),
      fetchCourseProgress(courseId, signal),
      fetchLatestPracticeSets(signal),
    ])
    return { chapters: course.chapters, completed: new Set(progress.completed_chapter_ids), sets }
  })
  const [startingId, setStartingId] = useState<number | null>(null)
  const [startError, setStartError] = useState<string | null>(null)

  async function start(chapterId: number) {
    setStartingId(chapterId)
    setStartError(null)
    try {
      const set = await startPracticeSet(chapterId)
      void navigate(`/practice/sets/${set.id}`)
    } catch (error) {
      setStartError(errorMessage(error))
      setStartingId(null)
    }
  }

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
            const sets = query.data.sets.filter((set) => set.chapter_id === chapter.id)
            const finished = sets.find((set) => set.finished_at !== null)
            const isInProgress = sets.some((set) => set.finished_at === null)
            const label = isInProgress ? '이어서 풀기' : finished ? '재응시하기' : '문제 풀기'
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
