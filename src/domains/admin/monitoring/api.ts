import { createMockOverview } from './mockData'
import type { MonitoringOverview, TimeRange } from './types'

/**
 * 모니터링 화면 데이터 조회.
 * TODO: 백엔드 준비 후 GET /api/admin/monitoring/overview?range={range} 호출로 교체.
 */
export async function fetchMonitoringOverview(range: TimeRange): Promise<MonitoringOverview> {
  return createMockOverview(range)
}

/**
 * 현재 상태 알림 확인 처리.
 * TODO: 백엔드 준비 후 POST /api/admin/monitoring/acknowledgements 호출로 교체.
 */
export async function acknowledgeSummary(): Promise<void> {}
