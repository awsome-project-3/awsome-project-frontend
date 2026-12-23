import { apiRequest } from '../../../api/client'
import type { Decision, HarnessEvent } from './types'

export const getEvents = () => apiRequest<HarnessEvent[]>('/harness-events')

export const decideReport = (reportId: number, decision: Decision, reason: string) =>
  apiRequest<unknown>(`/block-reports/${reportId}/decisions`, {
    method: 'POST',
    body: { decision, reason },
  })
