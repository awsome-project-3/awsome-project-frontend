import { useEffect, useState } from 'react'
import { errorMessage } from '../../api/client'
import { Button } from '../../components/Button'
import { AppealStatusBadge } from './AppealStatusBadge'
import { createAppeal } from './api'
import { markAppealSeen } from './appealStorage'
import styles from './appealCard.module.css'
import { isFinished } from './types'
import type { Appeal } from './types'

interface AppealCardProps {
  answerId: number
  /** 이 답에 낸 이의신청. 신청 전이면 undefined */
  appeal: Appeal | undefined
  onCreated: (appeal: Appeal) => void
  /** 결과가 나왔는지 확인. 점수도 함께 새로 조회 */
  onRefresh: () => Promise<void>
}

const STEPS = ['접수', 'AI 재평가', '강사 결정', '최종 결과']

function Progress({ appeal }: { appeal: Appeal }) {
  // 신청 응답을 받은 시점에 AI 재평가까지 끝난 상태
  const done = isFinished(appeal) ? STEPS.length : appeal.decision ? 3 : 2
  return (
    <ol className={styles.steps} aria-label="처리 상태">
      {STEPS.map((step, index) => (
        <li key={step} className={index < done ? styles.done : ''} aria-current={index === done ? 'step' : undefined}>
          {step}
        </li>
      ))}
    </ol>
  )
}

/** 문제별 이의신청. 신청하고 처리 상태와 강사 결정을 확인 */
export function AppealCard({ answerId, appeal, onCreated, onRefresh }: AppealCardProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [reason, setReason] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function run(action: () => Promise<void>) {
    setPending(true)
    setError(null)
    try {
      await action()
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setPending(false)
    }
  }

  const decision = appeal?.decision
  const rejection = appeal?.correction_rejection
  const finishedId = appeal && isFinished(appeal) ? appeal.id : null
  useEffect(() => {
    if (finishedId !== null) markAppealSeen(finishedId)
  }, [finishedId])

  return (
    <section className={styles.card} aria-label="이의신청">
      <header className={styles.header}>
        <h2>이의신청</h2>
        {appeal && <AppealStatusBadge appeal={appeal} />}
      </header>

      {!appeal && !isOpen && (
        <>
          <p>채점 결과가 이상하면 강사에게 다시 확인을 요청할 수 있어요.</p>
          <Button onClick={() => setIsOpen(true)}>이의신청하기</Button>
        </>
      )}
      {!appeal && isOpen && (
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
            <Button
              variant="primary"
              disabled={pending || !reason.trim()}
              onClick={() => void run(async () => onCreated(await createAppeal(answerId, reason.trim())))}
            >
              {pending ? 'AI가 다시 평가하고 있어요' : '신청하기'}
            </Button>
          </div>
        </>
      )}
      {appeal && (
        <>
          <dl className={styles.fields}>
            <dt>신청 사유</dt>
            <dd>{appeal.reason}</dd>
            {decision && (
              <>
                <dt>강사 결정 사유</dt>
                <dd>{decision.reason}</dd>
              </>
            )}
            {rejection && (
              <>
                <dt>관리자 거절 사유</dt>
                <dd>{rejection.reason}</dd>
              </>
            )}
          </dl>
          <Progress appeal={appeal} />
          {!isFinished(appeal) && (
            <>
              <p>
                {decision
                  ? `강사가 정답을 ${decision.corrected_label}번으로 정정 승인했어요. 관리자가 최종 확인하기 전까지 기존 점수가 유지돼요.`
                  : '최종 결과가 나오기 전까지 기존 점수가 유지돼요.'}
              </p>
              <Button disabled={pending} onClick={() => void run(onRefresh)}>
                {pending ? '확인 중' : '결과 확인'}
              </Button>
            </>
          )}
          {rejection && <p>관리자가 최종 검토에서 정정을 거절해 기존 점수가 유지돼요.</p>}
          {appeal.status === 'RESOLVED' && <p>정답이 {decision?.corrected_label}번으로 정정됐어요.</p>}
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
