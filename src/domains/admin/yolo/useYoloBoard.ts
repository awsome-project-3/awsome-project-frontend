import { useEffect, useState } from 'react'
import { fetchYoloBoard, fetchYoloEvents } from './api'
import type { YoloBoard, YoloEvent } from './types'

/** 관제 화면 갱신 주기(exam/decisions.md 2.2절) */
export const REFRESH_INTERVAL_MS = 5_000

/** 관제 화면 이벤트 개수와 더보기 팝업 개수 */
export const EVENT_LIMIT = 50
export const EVENT_LIMIT_MORE = 1000

/** 상태판과 이벤트 목록을 5초마다 다시 조회. 실패하면 마지막으로 받은 값을 유지 */
export function useYoloBoard(sessionId: string | null) {
  const [board, setBoard] = useState<YoloBoard | null>(null)
  const [events, setEvents] = useState<YoloEvent[] | null>(null)
  const [failed, setFailed] = useState(false)
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null)

  useEffect(() => {
    let controller = new AbortController()
    const load = () => {
      controller.abort()
      controller = new AbortController()
      const { signal } = controller
      Promise.all([fetchYoloBoard(signal), fetchYoloEvents(sessionId, EVENT_LIMIT, signal)]).then(
        ([nextBoard, nextEvents]) => {
          setBoard(nextBoard)
          setEvents(nextEvents.events)
          setFailed(false)
          setUpdatedAt(new Date())
        },
        () => {
          if (!signal.aborted) setFailed(true)
        },
      )
    }
    load()
    const timer = window.setInterval(load, REFRESH_INTERVAL_MS)
    return () => {
      window.clearInterval(timer)
      controller.abort()
    }
  }, [sessionId])

  return { board, events, failed, updatedAt }
}
