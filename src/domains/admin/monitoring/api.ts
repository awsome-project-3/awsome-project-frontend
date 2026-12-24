import { apiRequest } from '../../../api/client'
import type { MonitoringOverview, RecentPrompt, TimeRange } from './types'

/** Grafana 대시보드. 인프라 저장소 gitops/monitoring/dashboards의 uid */
export type GrafanaDashboard = 'awsome-service' | 'awsome-aws'

export const fetchMonitoringOverview = (range: TimeRange, signal: AbortSignal) =>
  apiRequest<MonitoringOverview>(`/admin/monitoring/overview?range=${range}`, { signal })

export const fetchRecentPrompts = (signal: AbortSignal) =>
  apiRequest<RecentPrompt[]>('/admin/monitoring/prompts', { signal })

/** 관리자 확인 후 1시간 동안 Grafana를 볼 수 있는 쿠키를 받음 */
export const startGrafanaSession = () =>
  apiRequest<void>('/admin/monitoring/grafana-session', { method: 'POST' })

export const grafanaUrl = (dashboard: GrafanaDashboard) => `/api/admin/grafana/d/${dashboard}?kiosk`
