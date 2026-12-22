import { useState } from 'react'
import { useCurrentUser } from '../auth/useCurrentUser'
import { CourseCard } from './components/CourseCard'
import { StudyLayout } from './layout/StudyLayout'
import styles from './study.module.css'
import { studyCourseIds } from './studyStorage'

export function StudyHomePage() {
  const user = useCurrentUser()
  const [completedOnly, setCompletedOnly] = useState(false)
  const courseIds = studyCourseIds()

  return (
    <StudyLayout activeMenu="study">
      <h1 className={styles.homeTitle}>학습하기</h1>
      <div className={styles.homeToolbar}>
        <div className={styles.tabs} role="tablist">
          <button type="button" role="tab" aria-selected="true" className={styles.tab}>
            수강 중인 강의 <span className={styles.tabCount}>{courseIds.length}</span>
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
        {courseIds.length === 0 && <p className={styles.status}>수강 중인 강의가 없어요.</p>}
        {courseIds.map((id) => (
          <CourseCard key={id} courseId={id} userId={user.id} completedOnly={completedOnly} />
        ))}
      </div>
    </StudyLayout>
  )
}
