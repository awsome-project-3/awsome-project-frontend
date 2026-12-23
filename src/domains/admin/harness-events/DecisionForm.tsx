import { useState } from 'react'
import { Button } from '../../../components/Button'
import styles from './harnessEvents.module.css'
import type { Decision } from './types'

interface DecisionFormProps {
  inExam: boolean
  pending: boolean
  onDecide: (decision: Decision, reason: string) => void
}

/** 결정은 바꿀 수 없으므로 버튼을 누른 뒤 한 번 더 확인 */
export function DecisionForm({ inExam, pending, onDecide }: DecisionFormProps) {
  const [reason, setReason] = useState('')
  const [selected, setSelected] = useState<Decision | null>(null)
  const isFalsePositive = selected === 'CONFIRM_FALSE_POSITIVE'

  return (
    <div className={styles.form}>
      <label>
        결정 사유 (필수, 학생에게 보여요)
        <textarea
          rows={3}
          maxLength={1000}
          disabled={pending}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </label>
      {selected ? (
        <div className={styles.confirm}>
          <p role="status">
            {pending
              ? isFalsePositive
                ? '답변을 다시 만들고 있어요. 30초 정도 걸릴 수 있어요.'
                : '결정을 저장하고 있어요'
              : isFalsePositive
                ? `오탐으로 확정할까요? 답변을 다시 만들어 ${inExam ? '시험이 끝난 뒤 ' : ''}학생에게 보여 줘요. 결정은 바꿀 수 없어요.`
                : '차단을 유지할까요? 결정은 바꿀 수 없어요.'}
          </p>
          <div className={styles.actions}>
            <Button disabled={pending} onClick={() => setSelected(null)}>
              취소
            </Button>
            <Button
              variant="primary"
              disabled={pending || !reason.trim()}
              onClick={() => onDecide(selected, reason.trim())}
            >
              {isFalsePositive ? '오탐으로 확정' : '차단 유지로 결정'}
            </Button>
          </div>
        </div>
      ) : (
        <div className={styles.actions}>
          <Button disabled={!reason.trim()} onClick={() => setSelected('KEEP_BLOCK')}>
            차단 유지
          </Button>
          <Button
            variant="primary"
            disabled={!reason.trim()}
            onClick={() => setSelected('CONFIRM_FALSE_POSITIVE')}
          >
            오탐 확정
          </Button>
        </div>
      )}
    </div>
  )
}
