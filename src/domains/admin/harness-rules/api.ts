import type {
  HarnessRule,
  HarnessRuleChange,
  HarnessRuleCreate,
  HarnessRuleUpdate,
} from './types'

// 공통 HTTP 요청 코드(src/api)가 병합되면 교체할 임시 구현
async function request<T>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem('access_token') ?? ''}`,
      'Content-Type': 'application/json',
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await response.json().catch(() => null)
  if (!response.ok) {
    throw new Error(data?.message ?? '서버에 연결할 수 없습니다. 잠시 후 다시 시도해 주세요.')
  }
  return data as T
}

export const getRules = () => request<HarnessRule[]>('/harness-rules')

export const createRule = (rule: HarnessRuleCreate) =>
  request<unknown>('/harness-rules', 'POST', rule)

export const updateRule = (ruleId: number, changes: HarnessRuleUpdate) =>
  request<unknown>(`/harness-rules/${ruleId}`, 'PATCH', changes)

export const getRuleChanges = (ruleId: number) =>
  request<HarnessRuleChange[]>(`/harness-rules/${ruleId}/changes`)
