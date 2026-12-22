import { useState } from 'react'
import { createRule } from './api'
import RulePanel from './RulePanel'
import ThresholdFields from './ThresholdFields'
import type { RuleThreshold } from './types'
import { useSaveRule } from './useSaveRule'

interface RuleCreatePanelProps {
  onClose: () => void
  onSaved: () => void
}

export default function RuleCreatePanel({ onClose, onSaved }: RuleCreatePanelProps) {
  const [ruleCode, setRuleCode] = useState('')
  const [description, setDescription] = useState('')
  const [threshold, setThreshold] = useState<RuleThreshold>({
    block_message: '',
    criteria: '',
    exam_only: false,
  })
  const [reason, setReason] = useState('')
  const { pending, error, save } = useSaveRule(onSaved)

  return (
    <RulePanel title="답변 검사 규칙 등록" onClose={onClose}>
      <p>기준에 맞는 답변을 AI가 찾아 차단합니다. 등록하면 바로 켜집니다.</p>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          save(() => createRule({ rule_code: ruleCode, description, threshold, reason }))
        }}
      >
        <label>
          규칙 코드 (영문 대문자, 숫자, 하이픈)
          <input
            pattern="[A-Z0-9]+(-[A-Z0-9]+)*"
            maxLength={20}
            required
            placeholder="예: COST-ADVICE"
            value={ruleCode}
            onChange={(event) => setRuleCode(event.target.value.toUpperCase())}
          />
        </label>
        <label>
          설명
          <input
            maxLength={255}
            required
            value={description}
            onChange={(event) => setDescription(event.target.value)}
          />
        </label>
        <ThresholdFields value={threshold} onChange={setThreshold} />
        <label>
          등록 사유 (필수)
          <textarea
            rows={2}
            maxLength={500}
            required
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </label>
        {error && (
          <p className="rule-error" role="alert">
            {error}
          </p>
        )}
        <div className="rule-actions">
          <button type="button" onClick={onClose}>
            취소
          </button>
          <button type="submit" className="rule-primary" disabled={pending}>
            {pending ? '등록하는 중' : '등록'}
          </button>
        </div>
      </form>
    </RulePanel>
  )
}
