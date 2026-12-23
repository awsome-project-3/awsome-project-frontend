import type { AppealReview } from '../../appeal/types'

export const RESULTS = {
  WAITING_ADMIN_FIX: { label: '정정 대기', tone: 'warning' },
  RESOLVED: { label: '정정 완료', tone: 'success' },
  ADMIN_REJECTED: { label: '정정 거절', tone: 'error' },
  REJECTED: { label: '기존 점수 유지', tone: 'neutral' },
} as const

export type Result = keyof typeof RESULTS

/** 관리자 목록에는 강사가 결정한 신청만 포함 */
export const getResult = (review: AppealReview) => review.status as Result
