import type { AiUsage, AuditItem } from './types'

const FEATURES: Record<string, string> = { TUTOR: '답변 작성', JUDGE: '답변 검사' }

export const getFeatureName = (feature: string) => FEATURES[feature] ?? feature

/** openai/gpt-5.6-luna에서 제공사를 뺀 이름. */
export const getModelName = (model: string) => model.split('/').at(-1) ?? model

export const countCalls = (usage: AiUsage[]) => usage.reduce((sum, item) => sum + item.request_count, 0)

/** 1달러보다 작은 값은 0으로 보이지 않도록 소수점 넷째 자리까지 표시. */
export function formatUsd(value: string) {
  const amount = Number(value)
  const digits = amount > 0 && amount < 1 ? 4 : 2
  return `$${amount.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits })}`
}

export function toPercent(part: number, total: number) {
  return total > 0 ? (part / total) * 100 : 0
}

export function formatPercent(percent: number) {
  return percent > 0 && percent < 1 ? '1% 미만' : `${Math.round(percent)}%`
}

export const formatToday = (iso: string) =>
  new Date(iso).toLocaleDateString('ko-KR', {
    timeZone: 'Asia/Seoul',
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  })

const AUDITS: Record<AuditItem['action'], (target: string) => string> = {
  RULE_CREATED: (rule) => `${rule} 규칙 추가`,
  RULE_UPDATED: (rule) => `${rule} 규칙 변경`,
  BLOCK_KEPT: (id) => `차단 신고 #${id} 차단 유지`,
  FALSE_POSITIVE_CONFIRMED: (id) => `차단 신고 #${id} 오탐 확정`,
  APPEAL_APPROVED: (id) => `이의신청 #${id} 정정 승인`,
  APPEAL_REJECTED: (id) => `이의신청 #${id} 정정 거절`,
  QUESTION_CORRECTED: (id) => `문제 #${id} 정답 정정`,
  CORRECTION_REJECTED: (id) => `이의신청 #${id} 문항 정정 거절`,
}

export const describeAudit = ({ action, target }: AuditItem) => AUDITS[action](target)
