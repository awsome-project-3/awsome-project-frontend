import { apiRequest } from '../../../api/client'
import type { AppealReview, AppealReviewList } from '../../appeal/types'

export function fetchCorrections(signal?: AbortSignal): Promise<AppealReviewList> {
  return apiRequest('/appeals/corrections', { signal })
}

/** 강사가 승인한 정정을 거절. 문항과 학생의 점수는 유지 */
export function rejectCorrection(appealId: number, reason: string): Promise<AppealReview> {
  return apiRequest(`/appeals/${appealId}/correction/rejection`, { method: 'POST', body: { reason } })
}

/** 강사가 정한 정답과 입력한 해설을 문항에 반영하고 신청한 학생의 점수 정정 */
export function correctQuestion(
  appealId: number,
  explanations: { option_id: number; explanation: string }[],
): Promise<AppealReview> {
  return apiRequest(`/appeals/${appealId}/correction`, { method: 'POST', body: { explanations } })
}
