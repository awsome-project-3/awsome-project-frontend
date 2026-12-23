import { apiRequest } from '../../api/client'
import type { Enrollment } from '../study/types'
import type { CourseList, CourseListParams, CourseOut } from './types'

/** 수강 신청을 받는 강의 목록. 검색어가 있으면 강의 이름·코드 부분 일치로 거름 */
export async function fetchCourses(params: CourseListParams, signal?: AbortSignal): Promise<CourseList> {
  const keyword = params.keyword.trim()
  const query = keyword ? `?${new URLSearchParams({ keyword })}` : ''
  const { items } = await apiRequest<{ items: CourseOut[] }>(`/courses${query}`, { signal })
  return {
    items: items.map((item) => ({
      id: item.course_id,
      code: item.course_code,
      title: item.course_title,
      total_chapters: item.total_chapters,
      total_sections: item.total_sections,
    })),
  }
}

export function enrollCourse(courseId: number): Promise<Enrollment> {
  return apiRequest(`/courses/${courseId}/enrollment`, { method: 'POST' })
}
