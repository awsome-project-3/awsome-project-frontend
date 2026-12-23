import { apiRequest } from '../../api/client'
import type { PracticeSet } from './types'

/** 수강 중인 강의 ID 목록 */
export async function fetchEnrolledCourseIds(signal?: AbortSignal): Promise<number[]> {
  const { items } = await apiRequest<{ items: { course_id: number }[] }>('/enrollments/me', { signal })
  return items.map((item) => item.course_id)
}

/** 단원의 문제 풀이 시작. 풀던 문제가 있으면 그 풀이를 반환 */
export function startPracticeSet(chapterId: number): Promise<PracticeSet> {
  return apiRequest('/practice-sets', { method: 'POST', body: { chapter_id: chapterId } })
}

export function fetchPracticeSet(setId: number, signal?: AbortSignal): Promise<PracticeSet> {
  return apiRequest(`/practice-sets/${setId}`, { signal })
}

/** 답 제출. 채점 결과와 해설이 반영된 풀이 전체를 반환 */
export function submitPracticeAnswer(setId: number, questionId: number, optionId: number): Promise<PracticeSet> {
  return apiRequest(`/practice-sets/${setId}/answers`, {
    method: 'POST',
    body: { question_id: questionId, option_id: optionId },
  })
}
