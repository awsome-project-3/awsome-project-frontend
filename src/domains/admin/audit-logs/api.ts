import { apiRequest } from '../../../api/client'
import type { AuditLog } from '../dashboard/types'

/** 최신순 최대 500건 */
export const fetchAuditLogs = (days: number, signal: AbortSignal) =>
  apiRequest<AuditLog[]>(`/admin/audit-logs?days=${days}`, { signal })
