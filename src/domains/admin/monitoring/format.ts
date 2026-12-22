import type { StatusTone } from '../../../components/StatusBadge'
import type { AlarmState, DeploymentStatus, HealthStatus } from './types'

const TIME_ZONE = 'Asia/Seoul'

export const HEALTH: Record<HealthStatus, { tone: StatusTone; label: string }> = {
  ok: { tone: 'success', label: '정상' },
  delayed: { tone: 'warning', label: '지연' },
  down: { tone: 'error', label: '장애' },
}

export const ALARM: Record<AlarmState, { tone: StatusTone; label: string }> = {
  firing: { tone: 'error', label: '발생 중' },
  ok: { tone: 'success', label: '정상' },
  muted: { tone: 'neutral', label: '음소거' },
}

export const DEPLOYMENT: Record<DeploymentStatus, { tone: StatusTone; label: string }> = {
  synced: { tone: 'success', label: '동기화됨' },
  deployed: { tone: 'success', label: '배포 완료' },
  applied: { tone: 'success', label: '적용됨' },
  out_of_sync: { tone: 'warning', label: '동기화 필요' },
  failed: { tone: 'error', label: '실패' },
}

export function formatNumber(value: number) {
  return value.toLocaleString('ko-KR')
}

export function formatWon(value: number) {
  return `₩${formatNumber(value)}`
}

export function formatDuration(ms: number) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(1)}s` : `${ms}ms`
}

/** 2026-12-22 형식의 서울 기준 날짜. */
export function toDateKey(iso: string) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: TIME_ZONE }).format(new Date(iso))
}

export function formatTime(iso: string) {
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date(iso))
}

function formatMonthDay(iso: string) {
  const [, month, day] = toDateKey(iso).split('-')
  return `${Number(month)}월 ${Number(day)}일`
}

/** 오늘이면 '오늘 14:55', 아니면 '12월 20일'. */
export function formatDeployedAt(iso: string, now: string) {
  return toDateKey(iso) === toDateKey(now) ? `오늘 ${formatTime(iso)}` : formatMonthDay(iso)
}

/** 오늘이면 '14:55', 하루 전이면 '어제', 그 전이면 '12월 20일'. */
export function formatEventAt(iso: string, now: string) {
  const days = (Date.parse(toDateKey(now)) - Date.parse(toDateKey(iso))) / 86_400_000
  if (days === 0) return formatTime(iso)
  return days === 1 ? '어제' : formatMonthDay(iso)
}
