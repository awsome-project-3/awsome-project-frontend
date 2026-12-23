import { useState } from 'react'
import { errorMessage } from '../../../api/client'
import { Button } from '../../../components/Button'
import styles from '../../appeal/appealReview.module.css'
import type { AppealReview } from '../../appeal/types'
import { correctQuestion } from './api'

interface CorrectionFormProps {
  review: AppealReview
  onCorrected: () => void
}

/** 정답은 강사가 정한 선택지로 고정하고 해설만 수정. 저장 전에 한 번 더 확인 */
export function CorrectionForm({ review, onCorrected }: CorrectionFormProps) {
  const { options, decision } = review
  const [explanations, setExplanations] = useState<Record<number, string>>(() =>
    Object.fromEntries(options.map((option) => [option.id, option.explanation ?? ''])),
  )
  const [confirming, setConfirming] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const current = options.find((option) => option.is_correct)
  const filled = options.every((option) => explanations[option.id].trim())

  async function save() {
    setPending(true)
    setError(null)
    try {
      await correctQuestion(
        review.id,
        options.map((option) => ({ option_id: option.id, explanation: explanations[option.id].trim() })),
      )
      onCorrected()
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
            disabled={pending || confirming}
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
      {confirming ? (
        <div className={styles.confirm}>
          <p role="status">문항을 정정할까요? 이후에 푸는 모든 학생에게 새 정답과 해설이 보여요.</p>
          <div className={styles.actions}>
            <Button disabled={pending} onClick={() => setConfirming(false)}>
              취소
            </Button>
            <Button variant="primary" disabled={pending} onClick={() => void save()}>
              {pending ? '저장 중' : '확정'}
            </Button>
          </div>
        </div>
      ) : (
        <div className={styles.actions}>
          <Button variant="primary" disabled={!filled} onClick={() => setConfirming(true)}>
            문항 정정
          </Button>
        </div>
      )}
    </div>
  )
}
