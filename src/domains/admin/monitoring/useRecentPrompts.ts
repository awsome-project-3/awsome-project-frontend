import { useEffect, useState } from 'react'
import { fetchRecentPrompts } from './api'
import type { RecentPrompt } from './types'

/** 최근 사용자 질문 조회. refreshKey가 바뀌면 다시 조회하고, 실패하면 마지막 목록을 유지 */
export function useRecentPrompts(refreshKey: string) {
  const [prompts, setPrompts] = useState<RecentPrompt[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    fetchRecentPrompts(controller.signal).then(
      (items) => {
        if (controller.signal.aborted) return
        setPrompts(items)
        setFailed(false)
      },
      () => {
        if (!controller.signal.aborted) setFailed(true)
      },
    )
    return () => controller.abort()
  }, [refreshKey])

  return { prompts, failed }
}