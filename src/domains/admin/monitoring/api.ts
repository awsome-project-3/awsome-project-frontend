import { apiRequest } from '../../../api/client'
import type { MonitoringOverview, TimeRange } from './types'

export const fetchMonitoringOverview = (range: TimeRange, signal: AbortSignal) =>
  apiRequest<MonitoringOverview>(`/admin/monitoring/overview?range=${range}`, { signal })
