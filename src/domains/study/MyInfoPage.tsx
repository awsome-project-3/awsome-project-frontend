import { useApiQuery } from '../../api/useApiQuery'
import cardStyles from '../../components/Card.module.css'
import { useCurrentUser } from '../auth/useCurrentUser'
import { fetchCourseChapters } from './api'
import { MyInfoSummary } from './components/MyInfoSummary'
import { allSections, summarizeProgress } from './courseProgress'
import styles from './dashboard.module.css'
import { StudyLayout } from './layout/StudyLayout'
import { useMyEnrollments } from './useMyEnrollments'
import { useStudyProgress } from './useStudyProgress'

/** 내 정보. 홈의 내 정보 카드와 같은 내용(가장 최근에 신청한 강의 기준) */
export function MyInfoPage() {
  const user = useCurrentUser()
  const enrollments = useMyEnrollments()
  const courseId = enrollments.data?.items[0]?.course_id ?? 0
  const query = useApiQuery(courseId ? `course:${courseId}` : null, (signal) => fetchCourseChapters(courseId, signal))
  const { loaded, completed } = useStudyProgress(user.id, courseId)

  const course = query.data && loaded ? query.data : null
  const summary = course && summarizeProgress(course, completed)
  const remainingMinutes =
    course &&
    allSections(course)
      .filter((section) => !completed.has(section.id))
      .reduce((sum, section) => sum + (section.estimated_minutes ?? 0), 0)

  return (
    <StudyLayout activeMenu="my-info">
      <h1 className={styles.title}>내 정보</h1>
      <div className={styles.myInfo}>
        {/* 화면 제목이 이미 '내 정보'라 카드 제목 없이 공통 카드 틀만 씀 */}
        <section className={cardStyles.card} aria-label="내 정보">
          <MyInfoSummary summary={summary} remainingMinutes={remainingMinutes} />
        </section>
      </div>
    </StudyLayout>
  )
}
