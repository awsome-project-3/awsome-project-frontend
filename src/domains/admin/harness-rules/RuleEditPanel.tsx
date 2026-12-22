import { useState } from 'react'
import { Button } from '../../../components/Button'
import { updateRule } from './api'
import styles from './harnessRules.module.css'
import { RuleChanges } from './RuleChanges'
import { RulePanel } from './RulePanel'
import { ThresholdFields } from './ThresholdFields'
import type { HarnessRule, RuleThreshold } from './types'
import { useSaveRule } from './useSaveRule'

interface RuleEditPanelProps {
  rule: HarnessRule
  /** 목록에서 스위치를 눌러 열면 바뀐 상태로 시작 */
  initialEnabled: boolean
  onClose: () => void
  onSaved: () => void
}

export function RuleEditPanel(props: RuleEditPanelProps) {
  const { rule, initialEnabled, onClose, onSaved } = props
  const [enabled, setEnabled] = useState(initialEnabled)
  const [threshold, setThreshold] = useState(rule.threshold)
  const [reason, setReason] = useState('')
  const { pending, error, save } = useSaveRule(onSaved)

  const changes = {
    ...(enabled !== rule.enabled && { enabled }),
    ...(threshold && changedItems(rule.threshold, threshold)),
  }
  const changed = Object.keys(changes).length > 0

  return (
    <RulePanel title={`${rule.rule_code} 수정`} onClose={onClose}>
      <p>{rule.description}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault()
          save(() => updateRule(rule.id, { ...changes, reason: reason.trim() }))
        }}
      >
        <label className={styles.check}>
          <input
            type="checkbox"
            role="switch"
            className={styles.switch}
            checked={enabled}
            onChange={(event) => setEnabled(event.target.checked)}
          />
          {enabled ? '켜짐' : '꺼짐'}
        </label>
        {rule.enabled && !enabled && (
          <p className={styles.warning}>저장하면 이 검사 없이 튜터가 답변해요.</p>
        )}
        {threshold ? (
          <ThresholdFields value={threshold} onChange={setThreshold} />
        ) : (
          <p>이 규칙은 켜기와 끄기만 바꿀 수 있어요.</p>
        )}
        <label>
          변경 사유 (필수)
          <textarea
            rows={2}
            maxLength={500}
            required
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          />
        </label>
        <p>저장하면 다음 요청부터 바로 적용되고 변경 이력에 남아요.</p>
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.actions}>
          <Button onClick={onClose}>취소</Button>
          <Button
            type="submit"
            variant="primary"
            disabled={pending || !changed || !reason.trim()}
          >
            {pending ? '저장하는 중' : '저장'}
          </Button>
        </div>
      </form>
      <RuleChanges ruleId={rule.id} />
    </RulePanel>
  )
}

/** 바뀐 기준값만 전달. 다른 관리자가 그사이 바꾼 항목을 덮어쓰지 않기 위함 */
function changedItems(before: RuleThreshold | null, after: RuleThreshold) {
  const cleaned = {
    ...after,
    ...(after.block_phrases && { block_phrases: withoutBlank(after.block_phrases) }),
    ...(after.allow_phrases && { allow_phrases: withoutBlank(after.allow_phrases) }),
  }
  const items = Object.entries(cleaned).filter(
    ([name, value]) =>
      JSON.stringify(value) !== JSON.stringify(before?.[name as keyof RuleThreshold]),
  )
  return items.length > 0 && { threshold: Object.fromEntries(items) as Partial<RuleThreshold> }
}

const withoutBlank = (phrases: string[]) =>
  phrases.map((phrase) => phrase.trim()).filter((phrase) => phrase)
