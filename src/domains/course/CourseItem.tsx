import { Link } from 'react-router'
import { CourseIcon } from '../../components/CourseIcon'
import type { Enrollment } from '../study/types'
import styles from './course.module.css'
import type { CourseSummary } from './types'

interface CourseItemProps {
  course: CourseSummary
  /** 수강하지 않은 강의면 null */
  status: Enrollment['status'] | null
  /** 수강 상태를 확인하고 있거나 신청 중 */
  busy: boolean
  error?: string
  onEnroll: () => void
}

export function CourseItem({ course, status, busy, error, onEnroll }: CourseItemProps) {
  return (
    <li className={styles.item}>
      <div className={styles.thumbnail}>
        <CourseIcon size={72} />
      </div>
      <div className={styles.itemBody}>
        {status && (
          <span className={styles.status} data-status={status}>
            {status === 'COMPLETED' ? '수료' : '수강 중'}
          </span>
        )}
        <h2>{course.title}</h2>
        <p className={styles.meta}>
          {course.total_chapters}단원 · {course.total_sections}섹션
        </p>
        {status ? (
          <Link to="/study" className={`${styles.action} ${styles.actionOutline}`}>
            {status === 'COMPLETED' ? '복습하기' : '학습하기'}
          </Link>
        ) : (
          <button type="button" className={styles.action} disabled={busy} onClick={onEnroll}>
            바로 신청
          </button>
        )}
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
      </div>
    </li>
  )
}
