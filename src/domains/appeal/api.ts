import { apiRequest } from '../../api/client'
import type { Appeal } from './types'

export function fetchMyAppeals(signal?: AbortSignal): Promise<Appeal[]> {
  return apiRequest('/appeals/me', { signal })
}

/** 이의신청. AI 재평가가 끝난 뒤 응답하므로 몇 초 걸림 */
export function createAppeal(answerId: number, reason: string): Promise<Appeal> {
  return apiRequest('/appeals', { method: 'POST', body: { answer_id: answerId, reason } })
}
