import { apiRequest } from '../../../api/client'
import type {
  HarnessRule,
  HarnessRuleChange,
  HarnessRuleCreate,
  HarnessRuleUpdate,
} from './types'

export const getRules = () => apiRequest<HarnessRule[]>('/harness-rules')

export const createRule = (rule: HarnessRuleCreate) =>
  apiRequest<unknown>('/harness-rules', { method: 'POST', body: rule })

export const updateRule = (ruleId: number, changes: HarnessRuleUpdate) =>
  apiRequest<unknown>(`/harness-rules/${ruleId}`, { method: 'PATCH', body: changes })

export const getRuleChanges = (ruleId: number) =>
  apiRequest<HarnessRuleChange[]>(`/harness-rules/${ruleId}/changes`)
