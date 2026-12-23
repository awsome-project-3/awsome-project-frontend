import { useEffect } from 'react'
import type { ReactNode } from 'react'
import { AppealStatusBadge } from './AppealStatusBadge'
import { markAppealSeen } from './appealStorage'
import styles from './appealCard.module.css'
import { isFinished } from './types'
import type { Appeal } from './types'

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

interface AppealDetailProps {
  appeal: Appeal
  /** 화면마다 다른 이동, 조회 버튼 */
  children: ReactNode
}

/** 신청한 이의신청의 사유, 처리 상태, 결과. 문제 풀이와 이의신청 내역에서 사용 */
export function AppealDetail({ appeal, children }: AppealDetailProps) {
  const { decision, correction_rejection: rejection } = appeal
  const finishedId = isFinished(appeal) ? appeal.id : null
  useEffect(() => {
    if (finishedId !== null) markAppealSeen(finishedId)
  }, [finishedId])

  return (
    <section className={styles.card} aria-label="이의신청">
      <header className={styles.header}>
        <h2>이의신청</h2>
        <AppealStatusBadge appeal={appeal} />
      </header>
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
        <p>
          {decision
            ? `강사가 정답을 ${decision.corrected_label}번으로 정정 승인했어요. 관리자가 최종 확인하기 전까지 기존 점수가 유지돼요.`
            : '최종 결과가 나오기 전까지 기존 점수가 유지돼요.'}
        </p>
      )}
      {rejection && <p>관리자가 최종 검토에서 정정을 거절해 기존 점수가 유지돼요.</p>}
      {appeal.status === 'RESOLVED' && <p>정답이 {decision?.corrected_label}번으로 정정됐어요.</p>}
      {children}
    </section>
  )
}
