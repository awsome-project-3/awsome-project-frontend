import { apiRequest } from '../../../api/client'
import type { AppealReview, AppealReviewList } from '../../appeal/types'

export function fetchCorrections(signal?: AbortSignal): Promise<AppealReviewList> {
  return apiRequest('/appeals/corrections', { signal })
}

/** 강사가 승인한 정정을 거절. 학생의 점수도 원래대로 복구 */
export function rejectCorrection(appealId: number, reason: string): Promise<AppealReview> {
  return apiRequest(`/appeals/${appealId}/correction/rejection`, { method: 'POST', body: { reason } })
}

/** 강사가 정한 정답과 입력한 해설을 문항에 반영 */
export function correctQuestion(
  appealId: number,
  explanations: { option_id: number; explanation: string }[],
): Promise<AppealReview> {
  return apiRequest(`/appeals/${appealId}/correction`, { method: 'POST', body: { explanations } })
}
