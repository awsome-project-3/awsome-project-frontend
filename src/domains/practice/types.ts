// 백엔드 practice 도메인 응답 형식 (app/domains/practice/schemas.py)

export interface PracticeOption {
  id: number
  /** 화면에 표시하는 선택지 번호(1부터) */
  label: number
  body: string
}

/** 문제의 기준 문서 위치 */
export interface PracticeSource {
  section_id: number
  /** 단원.섹션 번호. 예시 "1.2" */
  section_no: string
  section_title: string
  heading: string | null
}

export interface PracticeAnswer {
  id: number
  selected_option_id: number
  correct_option_id: number
  is_correct: boolean
  explanations: { option_id: number; explanation: string | null }[]
  sources: PracticeSource[]
  answered_at: string
}

export interface PracticeQuestion {
  id: number
  stem: string
  options: PracticeOption[]
  /** 정답·해설·근거. 답을 제출하기 전에는 null */
  answer: PracticeAnswer | null
}

/** GET /api/practice-sets 항목. 단원마다 가장 최근에 끝낸 풀이와 푸는 중인 풀이 */
export interface PracticeSetSummary {
  id: number
  chapter_id: number
  total: number
  correct_count: number
  finished_at: string | null
}

/** POST /api/practice-sets, GET /api/practice-sets/{id}, POST /api/practice-sets/{id}/answers 응답 */
export interface PracticeSet {
  id: number
  chapter_id: number
  chapter_no: number
  chapter_title: string
  total: number
  answered_count: number
  correct_count: number
  /** 모든 문제를 제출한 시각(ISO 8601). 푸는 중이면 null */
  finished_at: string | null
  questions: PracticeQuestion[]
}
