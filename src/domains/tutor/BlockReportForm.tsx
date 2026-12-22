import { useState, type FormEvent } from 'react'
import { ApiError, errorMessage } from '../../api/client'
import { Button } from '../../components/Button'
import { reportBlock } from './api'
import styles from './tutor.module.css'

interface BlockReportFormProps {
  eventId: number
}

type Status = 'idle' | 'editing' | 'sending' | 'done'

/** 차단된 답변이 잘못 막혔을 때 강사에게 검토 요청 */
export function BlockReportForm({ eventId }: BlockReportFormProps) {
  const [status, setStatus] = useState<Status>('idle')
  const [reason, setReason] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setStatus('sending')
    setError(null)
    try {
      await reportBlock(eventId, reason.trim())
      setStatus('done')
    } catch (err) {
      if (err instanceof ApiError && err.status === 409) {
        setStatus('done')
        return
      }
      setError(errorMessage(err))
      setStatus('editing')
    }
  }

  if (status === 'done') return <p className={styles.reportDone}>신고가 접수됐어요. 강사가 검토할 예정이에요.</p>
  if (status === 'idle') {
    return (
      <button type="button" className={styles.chip} onClick={() => setStatus('editing')}>
        잘못 차단됐다면 신고하기
      </button>
    )
  }
  return (
    <form className={styles.reportForm} onSubmit={handleSubmit}>
      <textarea
        required
        maxLength={1000}
        rows={2}
        placeholder="신고 사유를 입력해 주세요"
        value={reason}
        onChange={(e) => setReason(e.target.value)}
      />
      {error && <p className={styles.error}>{error}</p>}
      <div className={styles.reportActions}>
        <Button onClick={() => setStatus('idle')}>취소</Button>
        <Button type="submit" variant="primary" disabled={status === 'sending' || !reason.trim()}>
          신고
        </Button>
      </div>
    </form>
  )
}
