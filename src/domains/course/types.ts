/** 강의 전체 조회 화면에 표시할 강의 */
export interface CourseSummary {
  id: number
  code: string
  title: string
  total_chapters: number
  total_sections: number
}

export type CourseCategory = 'all' | 'basic' | 'certificate' | 'network' | 'security'
export type CourseSort = 'popular' | 'latest'

/** 강의 목록 조회 조건. keyword만 백엔드로 전달(정렬·분류는 준비 중) */
export interface CourseListParams {
  keyword: string
  category: CourseCategory
  sort: CourseSort
}

export interface CourseList {
  items: CourseSummary[]
}

/** GET /api/courses 응답 항목 (app/domains/learning/schemas.py CourseOut) */
export interface CourseOut {
  course_id: number
  course_code: string
  course_title: string
  total_chapters: number
  total_sections: number
  enrolled: boolean
}
