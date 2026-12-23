import { Card } from '../../../../components/Card'
import { formatDuration, NO_VALUE } from '../format'
import styles from '../monitoring.module.css'
import type { TutorTrace } from '../types'

export function TutorTraceCard({ trace }: { trace: TutorTrace }) {
  const total = trace.total_ms || 1
  const slowest = trace.spans.reduce<TutorTrace['spans'][number] | null>(
    (current, span) => (!current || span.duration_ms > current.duration_ms ? span : current),
    null,
  )

  return (
    <Card title="AI 튜터 응답 구간">
      <p className={styles.figure}>
        {trace.total_ms === null ? (
          trace.question_count === null ? NO_VALUE : '조회 기간에 튜터 질문이 없어요'
        ) : (
          <>
            <strong>{formatDuration(trace.total_ms)}</strong> 질문 {trace.question_count}건의 평균
          </>
        )}
      </p>
      <ul className={styles.spanList}>
        {trace.spans.map((span, index) => {
          const offset = trace.spans.slice(0, index).reduce((sum, item) => sum + item.duration_ms, 0)
          return (
            <li key={span.name}>
              <div className={styles.keyValue}>
                <span>{span.name}</span>
                <strong>{formatDuration(span.duration_ms)}</strong>
              </div>
              <div className={styles.spanTrack} aria-hidden="true">
                <div
                  className={styles.spanFill}
                  style={{
                    left: `${(offset / total) * 100}%`,
                    width: `${(span.duration_ms / total) * 100}%`,
                  }}
                />
              </div>
            </li>
          )
        })}
      </ul>
      {slowest && (
        <p className={styles.caption}>
          가장 오래 걸린 구간: {slowest.name} ({Math.round((slowest.duration_ms / total) * 100)}%)
        </p>
      )}
    </Card>
  )
}
