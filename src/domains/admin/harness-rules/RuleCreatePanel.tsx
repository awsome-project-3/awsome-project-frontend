import { useState } from 'react'
import { Button } from '../../../components/Button'
import { createRule } from './api'
import styles from './harnessRules.module.css'
import { RulePanel } from './RulePanel'
import { RULE_TEMPLATES } from './ruleTemplates'
import { ThresholdFields } from './ThresholdFields'
import type { RuleThreshold } from './types'
import { useSaveRule } from './useSaveRule'

const CUSTOM = 'custom'
const EMPTY: RuleThreshold = { block_message: '', criteria: '', exam_only: false }

interface RuleCreatePanelProps {
  /** 이미 등록된 규칙 코드. 다시 등록할 수 없으므로 선택 불가로 표시 */
  registeredCodes: string[]
  onClose: () => void
  onSaved: () => void
}

export function RuleCreatePanel(props: RuleCreatePanelProps) {
  const { registeredCodes, onClose, onSaved } = props
  const [selected, setSelected] = useState('')
  const [ruleCode, setRuleCode] = useState('')
  const [description, setDescription] = useState('')
  const [threshold, setThreshold] = useState(EMPTY)
  const [reason, setReason] = useState('')
  const { pending, error, save } = useSaveRule(onSaved)

  function select(value: string) {
    const template = RULE_TEMPLATES.find((item) => item.rule_code === value)
    setSelected(value)
    setRuleCode(template?.rule_code ?? '')
    setDescription(template?.description ?? '')
    setThreshold(template?.threshold ?? EMPTY)
  }

  return (
    <RulePanel title="답변 검사 규칙 등록" onClose={onClose}>
      <p>기준에 맞는 답변을 AI가 찾아 차단해요. 등록하면 바로 켜져요.</p>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          save(() => createRule({ rule_code: ruleCode, description, threshold, reason }))
        }}
      >
        <label>
          규칙 코드
          <select required value={selected} onChange={(event) => select(event.target.value)}>
            <option value="" disabled>
              선택하세요
            </option>
            {RULE_TEMPLATES.filter((item) => !registeredCodes.includes(item.rule_code)).map(
              (item) => (
                <option key={item.rule_code} value={item.rule_code}>
                  {item.rule_code} - {item.description}
                </option>
              ),
            )}
            <option value={CUSTOM}>직접 입력</option>
            <optgroup label="이미 등록됨 (목록에서 수정)">
              {registeredCodes.map((code) => (
                <option key={code} disabled>
                  {code}
                </option>
              ))}
            </optgroup>
          </select>
        </label>
        {selected === CUSTOM && (
          <label>
            직접 입력할 코드 (영문 대문자, 숫자, 하이픈)
            <input
              pattern="[A-Z0-9]+(-[A-Z0-9]+)*"
              maxLength={20}
              required
              placeholder="예: COST-ADVICE"
              value={ruleCode}
              onChange={(event) => setRuleCode(event.target.value.toUpperCase())}
            />
          </label>
        )}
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
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.actions}>
          <Button onClick={onClose}>취소</Button>
          <Button type="submit" variant="primary" disabled={pending}>
            {pending ? '등록하는 중' : '등록'}
          </Button>
        </div>
      </form>
    </RulePanel>
  )
}
