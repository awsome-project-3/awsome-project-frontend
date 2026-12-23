import { useEffect } from 'react'

/** Prometheus가 지표를 수집하는 간격과 같음 */
const REFRESH_INTERVAL_MS = 15_000

/** 15초마다 실행. 다른 탭을 보는 동안에는 멈추고 돌아오면 바로 실행. onRefresh는 바뀌지 않는 함수를 전달 */
export function useAutoRefresh(enabled: boolean, onRefresh: () => void) {
  useEffect(() => {
    if (!enabled) return
    const refresh = () => {
      if (!document.hidden) onRefresh()
    }
    const timer = window.setInterval(refresh, REFRESH_INTERVAL_MS)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [enabled, onRefresh])
}
