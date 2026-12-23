import { useState } from 'react'
import { useApiQuery } from '../../api/useApiQuery'
import { CourseIcon } from '../../components/CourseIcon'
import { StudyLayout } from '../study/layout/StudyLayout'
import { fetchCourses } from './api'
import styles from './course.module.css'
import { CourseFilters } from './CourseFilters'
import { CourseItem } from './CourseItem'
import type { CourseListParams } from './types'
import { useEnrollment } from './useEnrollment'

const INITIAL_PARAMS: CourseListParams = { keyword: '', category: 'all', sort: 'popular' }

/** 강의 전체 조회. 강의를 골라 바로 수강 신청 */
export function CourseListPage() {
  const [params, setParams] = useState(INITIAL_PARAMS)
  const query = useApiQuery(`courses:${JSON.stringify(params)}`, (signal) => fetchCourses(params, signal))
  const enrollment = useEnrollment()

  return (
    <StudyLayout>
      <div className={styles.page}>
        <h1 className={styles.title}>
          <CourseIcon size={36} />
          강의
        </h1>
        <CourseFilters value={params} onChange={setParams} disabled />

        {query.status === 'loading' && (
          <p className={styles.notice} role="status">
            강의를 불러오고 있어요
          </p>
        )}
        {query.status === 'error' && (
          <p className={`${styles.notice} ${styles.error}`} role="alert">
            {query.error.message}
          </p>
        )}
        {query.data?.items.length === 0 && <p className={styles.notice}>조건에 맞는 강의가 없어요.</p>}
        <ul className={styles.list}>
          {query.data?.items.map((course) => (
            <CourseItem
              key={course.id}
              course={course}
              status={enrollment.statusOf(course.id)}
              busy={enrollment.loading || enrollment.pendingId !== null}
              error={enrollment.failure?.courseId === course.id ? enrollment.failure.message : undefined}
              onEnroll={() => void enrollment.enroll(course.id)}
            />
          ))}
        </ul>
      </div>
    </StudyLayout>
  )
}
