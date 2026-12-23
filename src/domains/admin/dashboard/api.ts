import { apiRequest } from '../../../api/client'
import type { Dashboard } from './types'

export const fetchDashboard = (signal: AbortSignal) => apiRequest<Dashboard>('/admin/dashboard', { signal })
