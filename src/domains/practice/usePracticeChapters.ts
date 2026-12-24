import { useApiQuery } from '../../api/useApiQuery'
import { fetchCourseChapters, fetchCourseProgress, fetchMyEnrollments } from '../study/api'
import { fetchLatestPracticeSets } from './api'
import type { PracticeSetSummary } from './types'

/** 문제를 풀 강의의 단원, 완료한 단원 ID, 단원별 최근 풀이 */
export function usePracticeChapters(userId: number) {
  return useApiQuery(`practice-chapters:${userId}`, async (signal) => {
    const { items } = await fetchMyEnrollments(signal)
    const courses = await Promise.all(items.map((item) => fetchCourseChapters(item.course_id, signal)))
    // 본문이 없는 예시 강의는 단원을 완료할 수 없으므로 본문이 있는 강의 기준
    const course =
      courses.find(({ chapters }) => chapters.some(({ sections }) => sections.some((s) => s.has_content))) ??
      courses[0]
    if (!course) {
      return { chapters: [], completed: new Set<number>(), sets: [] as PracticeSetSummary[] }
    }
    const [progress, sets] = await Promise.all([
      fetchCourseProgress(course.course_id, signal),
      fetchLatestPracticeSets(signal),
    ])
    return { chapters: course.chapters, completed: new Set(progress.completed_chapter_ids), sets }
  })
}
