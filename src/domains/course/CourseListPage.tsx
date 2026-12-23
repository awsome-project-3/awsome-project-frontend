import { useEffect, useState } from 'react'
import { useApiQuery } from '../../api/useApiQuery'
import { CourseIcon } from '../../components/CourseIcon'
import { StudyLayout } from '../study/layout/StudyLayout'
import { fetchCourses } from './api'
import styles from './course.module.css'
import { CourseFilters } from './CourseFilters'
import { CourseItem } from './CourseItem'
import type { CourseList, CourseListParams } from './types'
import { useEnrollment } from './useEnrollment'

const INITIAL_PARAMS: CourseListParams = { keyword: '', category: 'all', sort: 'popular' }
/** 입력을 멈추고 이 시간이 지나면 검색(글자마다 요청하지 않도록) */
const SEARCH_DELAY_MS = 300

/** 강의 전체 조회. 강의를 골라 바로 수강 신청 */
export function CourseListPage() {
  const [params, setParams] = useState(INITIAL_PARAMS)
  const [keyword, setKeyword] = useState(INITIAL_PARAMS.keyword)
  useEffect(() => {
    const timer = setTimeout(() => setKeyword(params.keyword.trim()), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [params.keyword])
  const query = useApiQuery(`courses:${keyword}`, (signal) => fetchCourses({ ...params, keyword }, signal))
  // 새 검색 결과가 올 때까지 이전 결과를 그대로 보여 줌. 목록이 사라졌다 나타나며 화면이 흔들리지 않도록
  const [shown, setShown] = useState<{ keyword: string; list: CourseList } | null>(null)
  if (query.data && shown?.list !== query.data) setShown({ keyword, list: query.data })
  const enrollment = useEnrollment()

  return (
    <StudyLayout>
      <div className={styles.page}>
        <h1 className={styles.title}>
          <CourseIcon size={36} />
          강의
        </h1>
        <CourseFilters value={params} onChange={setParams} filtersDisabled />

        {query.status === 'loading' && !shown && (
          <p className={styles.notice} role="status">
            강의를 불러오고 있어요
          </p>
        )}
        {query.status === 'error' && (
          <p className={`${styles.notice} ${styles.error}`} role="alert">
            {query.error.message}
          </p>
        )}
        {query.status !== 'error' && shown?.list.items.length === 0 && (
          <p className={styles.notice}>
            {shown.keyword ? `'${shown.keyword}'에 맞는 강의가 없어요.` : '수강할 수 있는 강의가 없어요.'}
          </p>
        )}
        <ul className={styles.list}>
          {query.status !== 'error' &&
            shown?.list.items.map((course) => (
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
