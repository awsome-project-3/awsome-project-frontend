import { useEffect, useState } from 'react'
import { acknowledgeSummary, fetchMonitoringOverview } from './api'
import type { MonitoringOverview, TimeRange } from './types'

const REFRESH_INTERVAL_MS = 30_000

/** 조회 기간, 자동 새로고침, 로딩·오류, 확인 처리를 관리. */
export function useMonitoring() {
  const [range, setRange] = useState<TimeRange>('1h')
  const [autoRefresh, setAutoRefresh] = useState(true)
  const [refreshCount, setRefreshCount] = useState(0)
  const [data, setData] = useState<MonitoringOverview | null>(null)
  const [error, setError] = useState<'load' | 'acknowledge' | null>(null)
  const [acknowledgedTitle, setAcknowledgedTitle] = useState<string | null>(null)

  const reload = () => setRefreshCount((count) => count + 1)

  useEffect(() => {
    // 기간을 빠르게 바꿀 때 늦게 도착한 이전 응답은 무시.
    let ignore = false
    fetchMonitoringOverview(range).then(
      (overview) => {
        if (ignore) return
        setData(overview)
        setError(null)
      },
      () => {
        if (!ignore) setError('load')
      },
    )
    return () => {
      ignore = true
    }
  }, [range, refreshCount])

  useEffect(() => {
    if (!autoRefresh) return
    const timer = window.setInterval(() => setRefreshCount((count) => count + 1), REFRESH_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [autoRefresh])

  async function acknowledge() {
    if (!data) return
    const { title } = data.summary
    try {
      await acknowledgeSummary()
      setAcknowledgedTitle(title)
      setError(null)
    } catch {
      setError('acknowledge')
    }
  }

  return {
    data,
    error,
    range,
    setRange,
    autoRefresh,
    toggleAutoRefresh: () => setAutoRefresh((current) => !current),
    // 확인한 뒤 다른 문제가 생기면 다시 확인할 수 있도록 제목 단위로 비교.
    acknowledged: data !== null && (data.summary.acknowledged || data.summary.title === acknowledgedTitle),
    acknowledge,
    reload,
  }
}
