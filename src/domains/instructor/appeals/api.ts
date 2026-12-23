import { apiRequest } from '../../../api/client'
import type { AppealDecision, AppealReview, AppealReviewList } from '../../appeal/types'

interface AppealDecisionInput {
  decision: AppealDecision['decision']
  reason: string
  /** 정정할 정답. APPROVE일 때만 전달 */
  corrected_option_id?: number
}

export function fetchAppealReviews(signal?: AbortSignal): Promise<AppealReviewList> {
  return apiRequest('/appeals', { signal })
}

export function decideAppeal(appealId: number, input: AppealDecisionInput): Promise<AppealReview> {
  return apiRequest(`/appeals/${appealId}/decisions`, { method: 'POST', body: input })
}
