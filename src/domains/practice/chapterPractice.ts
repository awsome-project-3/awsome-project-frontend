import type { PracticeSetSummary } from './types'

/** 단원의 최근 결과와 버튼 문구. 단원 선택 화면과 홈 카드에서 함께 사용 */
export function chapterPractice(sets: PracticeSetSummary[], chapterId: number) {
  const own = sets.filter((set) => set.chapter_id === chapterId)
  const finished = own.find((set) => set.finished_at !== null)
  const isInProgress = own.some((set) => set.finished_at === null)
  return { finished, isInProgress, label: isInProgress ? '이어서 풀기' : finished ? '재응시하기' : '문제 풀기' }
}
