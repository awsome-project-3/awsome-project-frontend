import type { Appeal } from './types'

// 학생이 확인한 이의신청 결과. 서버에 읽음 기록이 없어 브라우저에 보관
const SEEN_KEY = 'awsome.appeal.seen'

/** 강사 결정을 본 뒤 관리자가 거절하면 새 결과로 다시 표시 */
export function appealResultKey({ id, decision, correction_rejection }: Appeal): number | string | null {
  if (correction_rejection) return `${id}:rejected`
  return decision ? id : null
}

export function loadSeenAppeals(): (number | string)[] {
  return JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]')
}

export function markAppealSeen(key: number | string): void {
  const seen = loadSeenAppeals()
  if (!seen.includes(key)) localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, key]))
}
