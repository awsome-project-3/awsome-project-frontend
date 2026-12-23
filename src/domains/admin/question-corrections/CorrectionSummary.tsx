import { Card } from '../../../components/Card'
import type { AppealReview } from '../../appeal/types'
import styles from '../harness-events/harnessEvents.module.css'
import { getResult } from './results'
import type { Result } from './results'

/** 결과별 건수와 단원별 이의신청 건수 */
export function CorrectionSummary({ reviews }: { reviews: AppealReview[] }) {
  const count = (result: Result) => reviews.filter((review) => getResult(review) === result).length
  const stats = [
    { label: '전체', count: reviews.length },
    { label: '정정 대기', count: count('WAITING_ADMIN_FIX') },
    { label: '정정 완료', count: count('RESOLVED') },
    { label: '관리자 거절', count: count('ADMIN_REJECTED') },
  ]
  const byChapter = new Map<string, number>()
  for (const { chapter_title } of reviews) byChapter.set(chapter_title, (byChapter.get(chapter_title) ?? 0) + 1)
  const chapters = [...byChapter].sort((a, b) => b[1] - a[1])

  return (
    <div className={styles.summary}>
      <Card title="처리 현황">
        <dl className={styles.stats} style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
          {stats.map(({ label, count }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{count}건</dd>
            </div>
          ))}
        </dl>
      </Card>
      <Card title="단원별 이의신청">
        {chapters.length === 0 && <p className={styles.caption}>처리한 이의신청이 없어요</p>}
        <ul className={styles.bars}>
          {chapters.map(([title, count]) => (
            <li key={title}>
              <span>{title}</span>
              <span className={styles.track}>
                <span style={{ width: `${(count / chapters[0][1]) * 100}%` }} />
              </span>
              <span>{count}건</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  )
}
