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

/** 강의 목록 조회 조건. 백엔드 검색·필터가 생기면 쿼리 문자열로 전달 */
export interface CourseListParams {
  keyword: string
  category: CourseCategory
  sort: CourseSort
}

export interface CourseList {
  items: CourseSummary[]
}
