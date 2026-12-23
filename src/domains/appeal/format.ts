/** 서울 시간 기준. 예: 12. 22. 14:31 */
export const formatDateTime = (value: string) =>
  new Date(value).toLocaleString('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  })

/** 예: 14분, 3시간 5분, 2일 4시간 */
export function formatDuration(ms: number): string {
  const minutes = Math.max(0, Math.floor(ms / 60_000))
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  if (days > 0) return `${days}일 ${hours % 24}시간`
  if (hours > 0) return `${hours}시간 ${minutes % 60}분`
  return minutes > 0 ? `${minutes}분` : '1분 미만'
}
