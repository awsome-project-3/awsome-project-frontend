import { Card } from '../../../../components/Card'
import { formatEventAt } from '../format'
import styles from '../monitoring.module.css'
import type { AlarmEvent } from '../types'

interface AlarmHistoryProps {
  events: AlarmEvent[]
  now: string
}

export function AlarmHistory({ events, now }: AlarmHistoryProps) {
  return (
    <Card title="알람 이력 (24시간)">
      {events.length === 0 ? (
        <p className={styles.description}>최근 24시간 동안 발생한 알람이 없어요</p>
      ) : (
        <ul className={styles.eventList}>
          {events.map((event) => (
            <li key={event.id}>
              <time dateTime={event.occurred_at}>{formatEventAt(event.occurred_at, now)}</time>
              <div>
                <strong>{event.title}</strong>
                <span>{event.result}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
