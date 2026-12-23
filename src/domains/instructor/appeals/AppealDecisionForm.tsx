import { useState } from 'react'
import { errorMessage } from '../../../api/client'
import { Button } from '../../../components/Button'
import styles from '../../appeal/appealReview.module.css'
import type { AppealDecision, AppealReview } from '../../appeal/types'
import { decideAppeal } from './api'

interface AppealDecisionFormProps {
  review: AppealReview
  onDecided: () => void
}

/** 결정은 바꿀 수 없으므로 버튼을 누른 뒤 한 번 더 확인 */
export function AppealDecisionForm({ review, onDecided }: AppealDecisionFormProps) {
  // 관리자가 문항을 먼저 고쳤으면 학생이 고른 답이 현재 정답일 수 있음
  const candidates = review.options.filter(
    (option) => !option.is_correct || (option.id === review.selected_option_id && !review.is_answer_correct),
  )
  const [reason, setReason] = useState('')
  // 이의신청은 대부분 자기 답이 맞다는 주장이므로 학생이 고른 답을 먼저 선택
  const [correctedId, setCorrectedId] = useState(
    (candidates.find((option) => option.id === review.selected_option_id) ?? candidates[0]).id,
  )
  const [selected, setSelected] = useState<AppealDecision['decision'] | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const corrected = candidates.find((option) => option.id === correctedId)

  async function decide(decision: AppealDecision['decision']) {
    setPending(true)
    setError(null)
    try {
      await decideAppeal(review.id, {
        decision,
        reason: reason.trim(),
        ...(decision === 'APPROVE' && { corrected_option_id: correctedId }),
      })
      onDecided()
    } catch (err) {
      setError(errorMessage(err))
      setPending(false)
    }
  }

  return (
    <div className={styles.form}>
      <label>
        정정할 정답 (정정을 승인할 때만 사용)
        <select
          value={correctedId}
          disabled={pending || selected !== null}
          onChange={(event) => setCorrectedId(Number(event.target.value))}
        >
          {candidates.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}번 {option.body}
            </option>
          ))}
        </select>
      </label>
      <label>
        결정 사유 (필수, 학생과 관리자에게 보여요)
        <textarea
          rows={3}
          maxLength={1000}
          disabled={pending}
          value={reason}
          onChange={(event) => setReason(event.target.value)}
        />
      </label>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      {selected ? (
        <div className={styles.confirm}>
          <p role="status">
            {selected === 'REJECT'
              ? '기존 점수를 유지할까요? 결정은 바꿀 수 없어요.'
              : corrected?.is_correct
                ? '정정을 승인할까요? 문항은 이미 고쳐졌고 신청한 학생의 점수만 바뀌어요. 결정은 바꿀 수 없어요.'
                : `정답을 ${corrected?.label}번으로 정정할까요? 신청한 학생의 점수에 바로 반영되고, 관리자가 최종 확인해 문항을 고치거나 거절해요. 결정은 바꿀 수 없어요.`}
          </p>
          <div className={styles.actions}>
            <Button disabled={pending} onClick={() => setSelected(null)}>
              취소
            </Button>
            <Button variant="primary" disabled={pending || !reason.trim()} onClick={() => void decide(selected)}>
              {pending ? '저장 중' : '확정'}
            </Button>
          </div>
        </div>
      ) : (
        <div className={styles.actions}>
          <Button disabled={!reason.trim()} onClick={() => setSelected('REJECT')}>
            기존 점수 유지
          </Button>
          <Button variant="primary" disabled={!reason.trim()} onClick={() => setSelected('APPROVE')}>
            정정 승인
          </Button>
        </div>
      )}
    </div>
  )
}
