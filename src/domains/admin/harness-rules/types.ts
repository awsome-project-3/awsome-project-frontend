export type RuleStage = 'PRE_CALL' | 'POST_CALL' | 'EXEC_LIMIT'

// 규칙마다 쓰는 항목이 다름. 서버가 받은 규칙에 있는 항목만 수정 가능
export interface RuleThreshold {
  block_message: string
  block_phrases?: string[]
  allow_phrases?: string[]
  criteria?: string
  exam_only?: boolean
  max_tokens?: number
}

export interface HarnessRule {
  id: number
  rule_code: string
  description: string
  stage: RuleStage
  enabled: boolean
  threshold: RuleThreshold | null
  updated_at: string
  blocked_count_30d: number
  false_positive_count_30d: number
}

export interface HarnessRuleCreate {
  rule_code: string
  description: string
  threshold: RuleThreshold
  reason: string
}

export interface HarnessRuleUpdate {
  enabled?: boolean
  threshold?: Partial<RuleThreshold>
  reason: string
}

interface RuleValue {
  enabled: boolean
  threshold: RuleThreshold | null
}

export interface HarnessRuleChange {
  id: number
  version_no: number
  before_value: RuleValue | null
  after_value: RuleValue
  changed_by: number
  reason: string
  changed_at: string
}
