import type { AppealReview, AppealStatus } from '../../appeal/types'

const WEEK = 7 * 24 * 60 * 60 * 1000

const seoulDate = (time: number) => new Date(time).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul' })

/** 처리한 이의신청의 집계 */
export function summarize(decided: AppealReview[], now: number) {
  const times = decided.map((review) => ({
    status: review.status,
    created: Date.parse(review.created_at),
    decided: Date.parse(review.decision?.decided_at ?? ''),
  }))
  const recent = times.filter((item) => item.decided > now - WEEK)
  const count = (status: AppealStatus) => recent.filter((item) => item.status === status).length
  const waitingFix = count('WAITING_ADMIN_FIX')
  const fixed = count('RESOLVED')
  const refused = count('ADMIN_REJECTED')

  return {
    today: times.filter((item) => seoulDate(item.decided) === seoulDate(now)).length,
    /** 신청부터 결정까지 걸린 평균 시간(ms). 처리한 신청이 없으면 null */
    averageMs: times.length
      ? times.reduce((sum, item) => sum + item.decided - item.created, 0) / times.length
      : null,
    /** 최근 7일 결과. 정정 승인은 문항 정정 대기, 완료, 거절의 합 */
    recent: { approved: waitingFix + fixed + refused, kept: count('REJECTED'), waitingFix, fixed, refused },
  }
}
