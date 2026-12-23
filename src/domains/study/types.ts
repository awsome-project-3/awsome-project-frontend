// 백엔드 content·learning 도메인 응답 형식
// (app/domains/content/schemas.py, app/domains/learning/schemas.py)

export interface SectionSummary {
  id: number
  task: string
  title: string
  subtitle: string | null
  summary: string | null
  estimated_minutes: number | null
  page_titles: string[]
  has_content: boolean
  /** 이전 섹션을 모두 완료하지 않아 열 수 없음. 본문 조회 시 403 CONTENT_SECTION_LOCKED */
  locked: boolean
}

export interface Chapter {
  id: number
  chapter_no: number
  title: string
  sections: SectionSummary[]
}

/** GET /api/courses/{course_id}/chapters 응답 */
export interface CourseChapters {
  course_id: number
  course_code: string
  course_title: string
  chapters: Chapter[]
}

export interface Figure {
  no: string
  caption: string
  alt: string
}

export interface ContentPage {
  no: number
  title: string
  markdown: string
  figures: Figure[]
}

/** GET /api/sections/{section_id}/content 응답 */
export interface SectionContent {
  id: number
  course_id: number
  chapter_id: number
  chapter_no: number
  chapter_title: string
  task: string
  title: string
  subtitle: string | null
  summary: string
  objectives: string[]
  estimated_minutes: number
  references: string[]
  intro: string
  pages: ContentPage[]
  prev_section_id: number | null
  next_section_id: number | null
}

/** GET /api/courses/{course_id}/progress, POST /api/sections/{section_id}/completion 응답 */
export interface CourseProgress {
  course_id: number
  /** 수강 상태. COMPLETED는 강의의 모든 단원 완료 */
  status: 'IN_PROGRESS' | 'COMPLETED'
  /** 수강 완료 시각(ISO 8601). COMPLETED일 때만 값이 있음 */
  completed_at: string | null
  total_sections: number
  completed_sections: number
  /** 완료한 섹션 ID(학습 순서) */
  completed_section_ids: number[]
  /** 학습 순서상 첫 미완료 섹션. 모두 완료했으면 null */
  current_section_id: number | null
  total_chapters: number
  completed_chapter_ids: number[]
  percent: number
}

/** 수강 신청한 강의와 진도율 */
export interface Enrollment {
  course_id: number
  course_code: string
  course_title: string
  /** 수강 신청 시각(ISO 8601) */
  enrolled_at: string
  status: 'IN_PROGRESS' | 'COMPLETED'
  completed_at: string | null
  total_sections: number
  completed_sections: number
  percent: number
}

/** GET /api/enrollments/me 응답. 최근 신청 순 */
export interface MyEnrollments {
  items: Enrollment[]
}
