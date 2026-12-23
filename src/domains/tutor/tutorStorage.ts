// 백엔드에 대화 목록 API가 생기기 전까지 강의별 대화 ID를 브라우저에 보관.
// 결정 배경은 .github/docs/tutor/decisions.md 참조

function conversationKey(userId: number, courseId: number) {
  return `awsome.tutor.${userId}.${courseId}.conversation`
}

export function loadConversationId(userId: number, courseId: number): string | null {
  return localStorage.getItem(conversationKey(userId, courseId))
}

export function saveConversationId(userId: number, courseId: number, id: string): void {
  localStorage.setItem(conversationKey(userId, courseId), id)
}

export function clearConversationId(userId: number, courseId: number): void {
  localStorage.removeItem(conversationKey(userId, courseId))
}

// 확인한 신고 결과. 다시 알리지 않도록 보관
const SEEN_REPORTS_KEY = 'awsome.tutor.seen-reports'

export function loadSeenReports(): string[] {
  return JSON.parse(localStorage.getItem(SEEN_REPORTS_KEY) ?? '[]')
}

export function saveSeenReports(results: string[]): void {
  localStorage.setItem(SEEN_REPORTS_KEY, JSON.stringify(results))
}
