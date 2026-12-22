import { Card } from '../../../../components/Card'
import { ExternalLink } from '../../../../components/ExternalLink'
import { EXTERNAL_LINKS } from '../externalLinks'
import { formatDuration } from '../format'
import styles from '../monitoring.module.css'
import type { TutorTrace } from '../types'

export function TutorTraceCard({ trace }: { trace: TutorTrace }) {
  const slowest = trace.spans.reduce<TutorTrace['spans'][number] | null>(
    (current, span) => (!current || span.duration_ms > current.duration_ms ? span : current),
    null,
  )

  return (
    <Card title="AI 튜터 응답 구간" action={<ExternalLink href={EXTERNAL_LINKS.trace}>트레이스</ExternalLink>}>
      <p className={styles.figure}>
        <strong>{formatDuration(trace.total_ms)}</strong> p95 요청 1건 기준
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
                    left: `${(offset / trace.total_ms) * 100}%`,
                    width: `${(span.duration_ms / trace.total_ms) * 100}%`,
                  }}
                />
              </div>
            </li>
          )
        })}
      </ul>
      {slowest && (
        <p className={styles.caption}>
          가장 오래 걸린 구간: {slowest.name} ({Math.round((slowest.duration_ms / trace.total_ms) * 100)}%)
        </p>
      )}
    </Card>
  )
}
