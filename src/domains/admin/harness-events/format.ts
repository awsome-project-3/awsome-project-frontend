import type { EventResult, HarnessEvent } from './types'

export const MODES = { LEARNING: '학습하기', EXAM: '모의시험' }

export const RESULTS = {
  WAITING: { label: '신고 대기', tone: 'warning' },
  FALSE_POSITIVE: { label: '오탐 확정', tone: 'success' },
  KEPT: { label: '차단 유지', tone: 'neutral' },
} as const

/** 신고하지 않은 차단은 차단 유지로 표시 */
export function getResult({ report }: HarnessEvent): EventResult {
  if (report && !report.decision) return 'WAITING'
  return report?.decision?.decision === 'CONFIRM_FALSE_POSITIVE' ? 'FALSE_POSITIVE' : 'KEPT'
}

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
