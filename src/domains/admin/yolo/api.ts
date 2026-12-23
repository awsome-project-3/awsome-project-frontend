import { apiRequest } from '../../../api/client'
import type { YoloBoard, YoloEvent } from './types'

export function fetchYoloBoard(signal?: AbortSignal): Promise<YoloBoard> {
  return apiRequest('/admin/yolo/sessions', { signal })
}

export function fetchYoloEvents(
  sessionId: string | null,
  limit: number,
  signal?: AbortSignal,
): Promise<{ events: YoloEvent[] }> {
  const query = new URLSearchParams({ limit: String(limit) })
  if (sessionId) query.set('session_id', sessionId)
  return apiRequest(`/admin/yolo/events?${query}`, { signal })
}
