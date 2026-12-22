import { Link } from 'react-router'
import { ApiError } from '../../../api/client'
import { useApiQuery } from '../../../api/useApiQuery'
import { Tag } from '../../../components/Tag'
import { fetchCourseChapters } from '../api'
import { resumeSection, sectionPath, summarizeProgress } from '../courseProgress'
import styles from '../study.module.css'
import { useStudyProgress } from '../useStudyProgress'
import { ProgressRing } from './ProgressRing'

interface CourseCardProps {
  courseId: number
  userId: number
  completedOnly: boolean
}

export function CourseCard({ courseId, userId, completedOnly }: CourseCardProps) {
  const query = useApiQuery(`course:${courseId}`, (signal) => fetchCourseChapters(courseId, signal))
  const { loaded, error: progressError, completed, lastSectionId } = useStudyProgress(userId, courseId)

  const loading = <article className={`${styles.courseCard} ${styles.courseCardLoading}`}>강의 정보를 불러오고 있어요</article>

  if (query.status === 'loading') return completedOnly ? null : loading
  if (query.status === 'error') {
    // 수강하지 않은 강의는 홈에 노출하지 않음
    if (query.error instanceof ApiError && query.error.code === 'CONTENT_NOT_ENROLLED') return null
    if (completedOnly) return null
    return (
      <article className={styles.courseCard}>
        <p className={styles.errorText}>{query.error.message}</p>
      </article>
    )
  }

  if (!loaded) {
    if (completedOnly) return null
    return progressError ? (
      <article className={styles.courseCard}>
        <p className={styles.errorText}>{progressError.message}</p>
      </article>
    ) : (
      loading
    )
  }

  const course = query.data
  const progress = summarizeProgress(course, completed)
  if (completedOnly && progress.percent < 100) return null

  const next = resumeSection(course, completed, lastSectionId)
  const actionLabel =
    progress.percent === 100 ? '복습하기' : progress.completedSections === 0 ? '시작하기' : '이어하기'

  return (
    <article className={styles.courseCard}>
      <div className={styles.courseCardMain}>
        <div>
          <Tag>{course.course_code}</Tag>
          <h2 className={styles.courseCardTitle}>{course.course_title}</h2>
        </div>
        <div className={styles.courseCardProgress}>
          <div className={styles.courseCardCount}>
            <strong>
              {progress.completedSections}/{progress.totalSections}
            </strong>
            <span>섹션 완료</span>
          </div>
          <ProgressRing percent={progress.percent} />
        </div>
      </div>
      <div className={styles.courseCardFooter}>
        <span className={styles.courseCardNext}>
          <span className={styles.courseCardArrows} aria-hidden="true">
            {'>>>'}
          </span>
          {next ? `${next.task} ${next.title}` : '준비된 섹션이 없어요'}
        </span>
        {next && (
          <Link to={sectionPath(course.course_id, next.id)} className={styles.linkPrimary}>
            {actionLabel}
          </Link>
        )}
      </div>
    </article>
  )
}
