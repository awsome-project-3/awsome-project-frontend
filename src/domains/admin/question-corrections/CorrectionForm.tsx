import { useState } from 'react'
import { errorMessage } from '../../../api/client'
import { Button } from '../../../components/Button'
import styles from '../../appeal/appealReview.module.css'
import type { AppealReview } from '../../appeal/types'
import { correctQuestion, rejectCorrection } from './api'

interface CorrectionFormProps {
  review: AppealReview
  onDone: () => void
}

/** 강사가 승인한 정정의 최종 승인과 거절. 정답은 강사가 정한 선택지로 고정하고 해설만 수정 */
export function CorrectionForm({ review, onDone }: CorrectionFormProps) {
  const { options, decision } = review
  const [explanations, setExplanations] = useState<Record<number, string>>(() =>
    Object.fromEntries(options.map((option) => [option.id, option.explanation ?? ''])),
  )
  const [reason, setReason] = useState('')
  const [selected, setSelected] = useState<'APPROVE' | 'REJECT' | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const current = options.find((option) => option.is_correct)
  const filled = options.every((option) => explanations[option.id].trim())

  async function save() {
    setPending(true)
    setError(null)
    try {
      if (selected === 'REJECT') {
        await rejectCorrection(review.id, reason.trim())
      } else {
        await correctQuestion(
          review.id,
          options.map((option) => ({ option_id: option.id, explanation: explanations[option.id].trim() })),
        )
      }
      onDone()
    } catch (err) {
      setError(errorMessage(err))
      setPending(false)
    }
  }

  return (
    <div className={styles.form}>
      <p className={styles.change}>
        정답 변경: {current?.label}번 → {decision?.corrected_label}번
      </p>
      <p className={styles.caption}>정답이 바뀌면 기존 해설과 맞지 않을 수 있어요. 해설을 확인하고 고쳐 주세요.</p>
      {options.map((option) => (
        <label key={option.id}>
          {option.label}번 해설{option.label === decision?.corrected_label && ' (새 정답)'}
          <textarea
            rows={2}
            maxLength={1000}
            disabled={selected !== null}
            value={explanations[option.id]}
            onChange={(event) => setExplanations((prev) => ({ ...prev, [option.id]: event.target.value }))}
          />
        </label>
      ))}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {selected ? (
        <div className={styles.confirm}>
          {selected === 'REJECT' && (
            <label>
              거절 사유 (필수, 학생과 강사에게 보여요)
              <textarea
                rows={3}
                maxLength={500}
                disabled={pending}
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
            </label>
          )}
          <p role="status">
            {selected === 'REJECT'
              ? '정정을 거절할까요? 문항과 학생의 점수는 그대로 유지돼요. 결정은 바꿀 수 없어요.'
              : '정정을 승인할까요? 신청한 학생의 점수에 새 정답이 반영되고, 이후에 푸는 모든 학생에게 새 정답과 해설이 보여요.'}{' '}
            같은 문항에 같은 정정을 기다리는 신청도 함께 처리돼요.
          </p>
          <div className={styles.actions}>
            <Button disabled={pending} onClick={() => setSelected(null)}>
              취소
            </Button>
            <Button
              variant="primary"
              disabled={pending || (selected === 'REJECT' && !reason.trim())}
              onClick={() => void save()}
            >
              {pending ? '저장 중' : selected === 'REJECT' ? '거절 확정' : '승인 확정'}
            </Button>
          </div>
        </div>
      ) : (
        <div className={styles.actions}>
          <Button onClick={() => setSelected('REJECT')}>정정 거절</Button>
          <Button variant="primary" disabled={!filled} onClick={() => setSelected('APPROVE')}>
            정정 승인
          </Button>
        </div>
      )}
    </div>
  )
}
