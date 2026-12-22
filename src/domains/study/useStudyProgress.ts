import { useCallback, useMemo, useState } from 'react'
import { useApiQuery } from '../../api/useApiQuery'
import { completeSection, fetchCourseProgress } from './api'
import { loadLastSection, saveLastSection } from './studyStorage'

interface StudyProgress {
  /** 진도 API 응답을 받았는지. false인 동안 completed는 빈 집합 */
  loaded: boolean
  error: Error | null
  completed: Set<number>
  lastSectionId: number | null
  /** 서버에 섹션 완료를 기록. 실패하면 예외 */
  markCompleted: (sectionId: number) => Promise<void>
  markVisited: (sectionId: number) => void
}

const EMPTY: number[] = []

/** 섹션 완료는 진도 API(DB), 마지막 학습 위치는 브라우저 저장소 */
export function useStudyProgress(userId: number, courseId: number): StudyProgress {
  const key = userId && courseId ? `progress:${userId}:${courseId}` : null
  const query = useApiQuery(key, (signal) => fetchCourseProgress(courseId, signal))

  // 완료 요청 응답으로 받은 최신 진도. 조회 응답보다 우선
  const [updated, setUpdated] = useState<{ key: string | null; ids: number[] } | null>(null)
  const ids = updated?.key === key ? updated.ids : (query.data?.completed_section_ids ?? EMPTY)
  const completed = useMemo(() => new Set(ids), [ids])

  const storageKey = `${userId}:${courseId}`
  const [last, setLast] = useState(() => ({ key: storageKey, id: loadLastSection(userId, courseId) }))
  // 사용자·강의가 바뀌면 저장소에서 다시 읽음
  const current = last.key === storageKey ? last : { key: storageKey, id: loadLastSection(userId, courseId) }
  if (current !== last) setLast(current)

  const markCompleted = useCallback(
    async (sectionId: number) => {
      const progress = await completeSection(sectionId)
      setUpdated({ key, ids: progress.completed_section_ids })
    },
    [key],
  )

  const markVisited = useCallback(
    (sectionId: number) => {
      saveLastSection(userId, courseId, sectionId)
      setLast((prev) => (prev.id === sectionId ? prev : { ...prev, id: sectionId }))
    },
    [userId, courseId],
  )

  return {
    loaded: updated?.key === key || query.status === 'success',
    error: query.status === 'error' ? query.error : null,
    completed,
    lastSectionId: current.id,
    markCompleted,
    markVisited,
  }
}
