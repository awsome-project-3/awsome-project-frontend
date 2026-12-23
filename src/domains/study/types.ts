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

/** GET /api/courses/{course_id}/stats 응답. 진도 보기 화면의 학습 통계 */
export interface CourseStats {
  course_id: number
  /** 학습 중 AI 튜터에게 보낸 질문 수. 모의시험 중 질문은 제외 */
  tutor_question_count: number
  /** 연속 학습일. 섹션 완료일(한국 시간) 기준, 오늘 또는 어제부터 이어진 일수 */
  streak_days: number
  /** 마지막으로 섹션을 완료한 날(YYYY-MM-DD). 없으면 null */
  last_studied_on: string | null
  /** 완료한 단원의 AI가 질문하기 답안 수(재응시 포함 모든 풀이) */
  practice_answered_count: number
  /** 그중 정답 수 */
  practice_correct_count: number
  /** 단원별 점수의 기준인 가장 최근에 끝난 모의시험 세션. 없으면 null */
  exam_session_id: string | null
  exam_ended_at: string | null
  /** 최근 모의시험의 단원별 채점 문항 수와 정답 수. 단원 번호 순. 응시 기록이 없으면 빈 목록 */
  exam_chapter_scores: ExamChapterScore[]
}

export interface ExamChapterScore {
  chapter_id: number
  chapter_no: number
  total: number
  /** 맞힌 문항 수. 미응답은 오답 */
  correct: number
}
