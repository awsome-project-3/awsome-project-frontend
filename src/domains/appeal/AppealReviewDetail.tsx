import type { ReactNode } from 'react'
import { Card } from '../../components/Card'
import { DecisionBadge } from './AppealStatusBadge'
import styles from './appealReview.module.css'
import { formatDateTime } from './format'
import type { AppealReview } from './types'

interface AppealReviewDetailProps {
  review: AppealReview
  /** 결정이나 정정 입력 */
  children?: ReactNode
}

/** 문제, 학생의 답과 사유, AI 의견, 강사 결정, 관리자의 정정 거절 */
export function AppealReviewDetail({ review, children }: AppealReviewDetailProps) {
  const { decision, correction_rejection: rejection } = review
  return (
    <div className={styles.detail}>
      <Card title="신청 내용">
        <p className={styles.stem}>{review.stem}</p>
        <ul className={styles.options}>
          {review.options.map((option) => (
            <li key={option.id}>
              <p>
                <strong>{option.label}번</strong> {option.body}
                {option.is_correct && <span className={styles.correct}>현재 정답</span>}
                {option.id === review.selected_option_id && <span className={styles.chosen}>학생이 고른 답</span>}
              </p>
              {option.explanation && <p className={styles.caption}>{option.explanation}</p>}
            </li>
          ))}
        </ul>
        <dl className={styles.fields}>
          <dt>
            신청 사유{' '}
            <span>
              {review.student_name} · {formatDateTime(review.created_at)}
            </span>
          </dt>
          <dd>{review.reason}</dd>
          <dt>
            AI 재평가 의견 <span>참고용</span>
          </dt>
          <dd>{review.ai_reeval_summary ?? 'AI 의견을 만들지 못했어요. 문제와 해설을 직접 확인해 주세요.'}</dd>
          {decision && (
            <>
              <dt>
                강사 결정 <span>{formatDateTime(decision.decided_at)}</span>
              </dt>
              <dd className={styles.decision}>
                <DecisionBadge decision={decision} />
                {decision.corrected_label && <strong>정정할 정답: {decision.corrected_label}번</strong>}
                <span>{decision.reason}</span>
              </dd>
            </>
          )}
          {rejection && (
            <>
              <dt>
                관리자 정정 거절 <span>{formatDateTime(rejection.rejected_at)}</span>
              </dt>
              <dd>{rejection.reason}</dd>
            </>
          )}
        </dl>
        {children}
      </Card>
    </div>
  )
}
