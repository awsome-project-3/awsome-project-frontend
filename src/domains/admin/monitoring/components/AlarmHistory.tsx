import { Card } from '../../../../components/Card'
import { ExternalLink } from '../../../../components/ExternalLink'
import { EXTERNAL_LINKS } from '../externalLinks'
import { formatEventAt } from '../format'
import styles from '../monitoring.module.css'
import type { AlarmEvent } from '../types'

interface AlarmHistoryProps {
  events: AlarmEvent[]
  now: string
}

export function AlarmHistory({ events, now }: AlarmHistoryProps) {
  return (
    <Card title="알림 이력" action={<ExternalLink href={EXTERNAL_LINKS.n8n}>n8n</ExternalLink>}>
      {events.length === 0 ? (
        <p className={styles.description}>아직 보낸 알림이 없어요</p>
      ) : (
        <ul className={styles.eventList}>
          {events.map((event) => (
            <li key={event.id}>
              <time dateTime={event.occurred_at}>{formatEventAt(event.occurred_at, now)}</time>
              <div>
                <strong>{event.title}</strong>
                <span data-issue={event.has_delivery_issue}>{event.result}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
