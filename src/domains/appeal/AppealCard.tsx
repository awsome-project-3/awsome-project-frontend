import { useState } from 'react'
import { useNavigate } from 'react-router'
import { errorMessage } from '../../api/client'
import { Button } from '../../components/Button'
import { AppealDetail } from './AppealDetail'
import { createAppeal } from './api'
import styles from './appealCard.module.css'
import type { Appeal } from './types'

interface AppealCardProps {
  answerId: number
  /** 이 답에 낸 이의신청. 신청 전이면 undefined */
  appeal: Appeal | undefined
  onCreated: (appeal: Appeal) => void
}

/** 문제별 이의신청. 신청한 뒤에는 이의신청 내역에서 결과 확인 */
export function AppealCard({ answerId, appeal, onCreated }: AppealCardProps) {
  const navigate = useNavigate()
  const [isOpen, setIsOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (appeal) {
    return (
      <AppealDetail appeal={appeal}>
        <Button onClick={() => void navigate(`/appeals?id=${appeal.id}`)}>결과 보기</Button>
      </AppealDetail>
    )
  }

  async function submit() {
    setPending(true)
    setError(null)
    try {
      onCreated(await createAppeal(answerId, reason.trim()))
    } catch (err) {
      setError(errorMessage(err))
      setPending(false)
    }
  }

  return (
    <section className={styles.card} aria-label="이의신청">
      <header className={styles.header}>
        <h2>이의신청</h2>
      </header>
      {isOpen ? (
        <>
          <label className={styles.reason}>
            사유
            <textarea
              rows={4}
              maxLength={1000}
              placeholder="어떤 점이 이상한지 적어 주세요"
              value={reason}
              disabled={pending}
              onChange={(event) => setReason(event.target.value)}
            />
          </label>
          <p>문제마다 한 번만 신청할 수 있어요.</p>
          <div className={styles.actions}>
            <Button disabled={pending} onClick={() => setIsOpen(false)}>
              취소
            </Button>
            <Button variant="primary" disabled={pending || !reason.trim()} onClick={() => void submit()}>
              {pending ? 'AI가 다시 평가하고 있어요' : '신청하기'}
            </Button>
          </div>
        </>
      ) : (
        <>
          <p>채점 결과가 이상하면 강사에게 다시 확인을 요청할 수 있어요.</p>
          <Button onClick={() => setIsOpen(true)}>이의신청하기</Button>
        </>
      )}
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </section>
  )
}
