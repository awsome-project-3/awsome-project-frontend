import { useState } from 'react'
import { useCurrentUser } from '../auth/useCurrentUser'
import { CourseCard } from './components/CourseCard'
import { StudyLayout } from './layout/StudyLayout'
import styles from './study.module.css'
import { useMyEnrollments } from './useMyEnrollments'

export function StudyHomePage() {
  const user = useCurrentUser()
  const [completedOnly, setCompletedOnly] = useState(false)
  const query = useMyEnrollments()
  const enrollments = query.data?.items ?? []
  const visible = completedOnly ? enrollments.filter((item) => item.status === 'COMPLETED') : enrollments

  return (
    <StudyLayout activeMenu="study">
      <h1 className={styles.homeTitle}>학습하기</h1>
      <div className={styles.homeToolbar}>
        <div className={styles.tabs} role="tablist">
          <button type="button" role="tab" aria-selected="true" className={styles.tab}>
            수강 중인 강의 <span className={styles.tabCount}>{enrollments.length}</span>
          </button>
        </div>
        <label className={styles.switch}>
          수료한 강의만 보기
          <input
            type="checkbox"
            role="switch"
            checked={completedOnly}
            onChange={(e) => setCompletedOnly(e.target.checked)}
          />
          <span className={styles.switchTrack} aria-hidden="true" />
        </label>
      </div>
      <div className={styles.courseList}>
        {query.status === 'loading' && (
          <p className={styles.status} role="status">
            수강 목록을 불러오고 있어요
          </p>
        )}
        {query.status === 'error' && (
          <p className={`${styles.status} ${styles.errorText}`} role="alert">
            {query.error.message}
          </p>
        )}
        {query.status === 'success' && visible.length === 0 && (
          <p className={styles.status}>{completedOnly ? '수료한 강의가 없어요.' : '수강 중인 강의가 없어요.'}</p>
        )}
        {visible.map((item) => (
          <CourseCard key={item.course_id} courseId={item.course_id} userId={user.id} />
        ))}
      </div>
    </StudyLayout>
  )
}
