import { apiRequest } from '../../api/client'
import type { Enrollment } from '../study/types'
import type { CourseList, CourseListParams } from './types'

// 강의 전체 조회 API가 생기기 전까지 쓰는 목록. 로컬 DB의 AWS-SAA 강의(ID 1)와 같음
const TEMPORARY_COURSES: CourseList = {
  items: [
    {
      id: 1,
      code: 'AWS-SAA',
      title: 'AWS Certified Solutions Architect - Associate',
      total_chapters: 4,
      total_sections: 14,
    },
  ],
}

/**
 * 강의 전체 조회. API가 생기면 이 함수만 아래처럼 교체
 * `apiRequest(`/courses?${new URLSearchParams({ ...params })}`, { signal })`
 */
export function fetchCourses(_params: CourseListParams, _signal?: AbortSignal): Promise<CourseList> {
  return Promise.resolve(TEMPORARY_COURSES)
}

export function enrollCourse(courseId: number): Promise<Enrollment> {
  return apiRequest(`/courses/${courseId}/enrollment`, { method: 'POST' })
}
