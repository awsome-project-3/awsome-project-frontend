import { Link } from 'react-router'
import { Card } from '../../components/Card'
import { AppealStatusBadge } from './AppealStatusBadge'
import { loadSeenAppeals } from './appealStorage'
import styles from './appealHistory.module.css'
import type { Appeal } from './types'

/** 이의신청 내역. 아직 보지 않은 결과를 먼저 알리고, 누르면 신청한 문제로 이동 */
export function AppealHistory({ appeals }: { appeals: Appeal[] }) {
  const seen = loadSeenAppeals()
  const isNew = (appeal: Appeal) => appeal.decision !== null && !seen.includes(appeal.id)
  const newCount = appeals.filter(isNew).length
  if (appeals.length === 0) return null

  return (
    <Card title="이의신청 내역" action={<span className={styles.muted}>{appeals.length}건</span>}>
      {newCount > 0 && (
        <p className={styles.notice} role="status">
          검토가 끝난 이의신청이 {newCount}건 있어요. 눌러서 결과를 확인해 주세요.
        </p>
      )}
      <ul className={styles.list}>
        {[...appeals]
          .sort((a, b) => Number(isNew(b)) - Number(isNew(a)))
          .map((appeal) => (
            <li key={appeal.id}>
              <Link to={`/practice/sets/${appeal.set_id}?question=${appeal.question_id}`} className={styles.item}>
                <span className={styles.stem}>{appeal.stem}</span>
                {isNew(appeal) && <strong className={styles.new}>새 결과</strong>}
                <span className={styles.muted}>{new Date(appeal.created_at).toLocaleDateString('ko-KR')} 신청</span>
                <AppealStatusBadge appeal={appeal} />
              </Link>
            </li>
          ))}
      </ul>
    </Card>
  )
}
