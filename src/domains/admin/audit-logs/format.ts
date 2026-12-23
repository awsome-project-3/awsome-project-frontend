import type { AuditAction } from '../dashboard/types'

export type AuditCategory = 'RULE' | 'BLOCK' | 'APPEAL' | 'QUESTION'

export const CATEGORIES: Record<AuditCategory, string> = {
  RULE: '하네스 규칙',
  BLOCK: '차단 신고',
  APPEAL: '이의신청',
  QUESTION: '문제 정정',
}

export const CATEGORY_OF: Record<AuditAction, AuditCategory> = {
  RULE_CREATED: 'RULE',
  RULE_UPDATED: 'RULE',
  BLOCK_KEPT: 'BLOCK',
  FALSE_POSITIVE_CONFIRMED: 'BLOCK',
  APPEAL_APPROVED: 'APPEAL',
  APPEAL_REJECTED: 'APPEAL',
  CORRECTION_REJECTED: 'APPEAL',
  QUESTION_CORRECTED: 'QUESTION',
}

export interface ValueChange {
  name: string
  before: string
  after: string
}

const NONE = '없음'

const toText = (value: unknown) =>
  value === null || value === undefined ? NONE : typeof value === 'string' ? value : JSON.stringify(value)

/** 규칙은 항목 이름, 문제는 선택지 번호로 풀어서 비교 */
function toFields(value: unknown): Map<string, string> {
  if (Array.isArray(value)) {
    return new Map(
      (value as { label: number; is_correct: boolean; explanation: string | null }[]).map((option) => [
        `선택지 ${option.label}`,
        `${option.is_correct ? '정답' : '오답'} · ${option.explanation ?? '해설 없음'}`,
      ]),
    )
  }
  if (value && typeof value === 'object') {
    return new Map(Object.entries(value).map(([name, item]) => [name, toText(item)]))
  }
  return new Map()
}

/** 값이 달라진 항목만 */
export function getChanges(before: unknown, after: unknown): ValueChange[] {
  const [old, current] = [toFields(before), toFields(after)]
  return [...new Set([...old.keys(), ...current.keys()])]
    .map((name) => ({ name, before: old.get(name) ?? NONE, after: current.get(name) ?? NONE }))
    .filter((change) => change.before !== change.after)
}
