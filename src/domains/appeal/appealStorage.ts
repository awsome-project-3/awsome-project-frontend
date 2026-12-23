// 학생이 확인한 이의신청 결과. 서버에 읽음 기록이 없어 브라우저에 보관
const SEEN_KEY = 'awsome.appeal.seen'

export function loadSeenAppeals(): number[] {
  return JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]')
}

export function markAppealSeen(appealId: number): void {
  const seen = loadSeenAppeals()
  if (!seen.includes(appealId)) localStorage.setItem(SEEN_KEY, JSON.stringify([...seen, appealId]))
}
