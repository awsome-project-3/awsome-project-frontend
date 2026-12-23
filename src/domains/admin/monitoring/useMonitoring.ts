import { useCallback, useEffect, useState } from 'react'
import { fetchMonitoringOverview } from './api'
import type { MonitoringOverview, TimeRange } from './types'
import { useAutoRefresh } from './useAutoRefresh'

/** 조회 기간, 자동 새로고침, 로딩·오류, 확인 처리를 관리. */
export function useMonitoring() {
  const [range, setRange] = useState<TimeRange>('1h')
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [refreshCount, setRefreshCount] = useState(0)
  const [data, setData] = useState<MonitoringOverview | null>(null)
  const [error, setError] = useState<'load' | null>(null)
  const [acknowledgedTitle, setAcknowledgedTitle] = useState<string | null>(null)

  const reload = useCallback(() => setRefreshCount((count) => count + 1), [])

  useEffect(() => {
    // 기간을 빠르게 바꿀 때 늦게 도착한 이전 응답은 무시.
    const controller = new AbortController()
    fetchMonitoringOverview(range, controller.signal).then(
      (overview) => {
        if (controller.signal.aborted) return
        setData(overview)
        setError(null)
      },
      () => {
        if (!controller.signal.aborted) setError('load')
      },
    )
    return () => controller.abort()
  }, [range, refreshCount])

  useAutoRefresh(autoRefresh, reload)

  /** 이 화면에서만 확인한 것으로 표시. 서버에 저장하지 않음 */
  function acknowledge() {
    if (data) setAcknowledgedTitle(data.summary.title)
  }

  return {
    data,
    error,
    range,
    setRange,
    autoRefresh,
    toggleAutoRefresh: () => setAutoRefresh((current) => !current),
    // 확인한 뒤 다른 문제가 생기면 다시 확인할 수 있도록 제목 단위로 비교.
    acknowledged: data !== null && data.summary.title === acknowledgedTitle,
    acknowledge,
    reload,
  }
}
