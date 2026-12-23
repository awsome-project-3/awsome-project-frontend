export type StudyMenuKey = 'home' | 'study' | 'scores' | 'ai-question' | 'appeals' | 'mock-exam' | 'my-info'

interface StudyMenuItem {
  key: StudyMenuKey
  label: string
  /** 화면이 구현된 메뉴만 경로를 지정. 없으면 '준비 중'으로 표시. */
  path?: string
}

export const STUDY_MENU: readonly StudyMenuItem[] = [
  { key: 'home', label: '홈', path: '/home' },
  { key: 'study', label: '학습하기', path: '/study' },
  { key: 'scores', label: '진도 보기', path: '/progress' },
  { key: 'ai-question', label: 'AI 질문', path: '/practice' },
  { key: 'appeals', label: '이의신청 내역', path: '/appeals' },
  { key: 'mock-exam', label: '모의시험', path: '/exams' },
  { key: 'my-info', label: '내 정보', path: '/my-info' },
]
