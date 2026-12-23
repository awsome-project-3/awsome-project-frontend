import { Link } from 'react-router'
import { errorMessage } from '../../api/client'
import { useApiQuery } from '../../api/useApiQuery'
import { Card } from '../../components/Card'
import { useCurrentUser } from '../auth/useCurrentUser'
import { StudyLayout } from '../study/layout/StudyLayout'
import { AppealStatusBadge } from './AppealStatusBadge'
import { fetchMyAppeals } from './api'
import { appealResultKey, loadSeenAppeals } from './appealStorage'
import styles from './appealHistory.module.css'
import type { Appeal } from './types'

function AppealList({ appeals }: { appeals: Appeal[] }) {
  const seen = loadSeenAppeals()
  const isNew = (appeal: Appeal) => {
    const key = appealResultKey(appeal)
    return key !== null && !seen.includes(key)
  }
  const newCount = appeals.filter(isNew).length

  return (
    <Card title="신청한 문제" action={<span className={styles.muted}>{appeals.length}건</span>}>
      {newCount > 0 && (
        <p className={styles.notice} role="status">
          검토가 끝난 이의신청이 {newCount}건 있어요. 눌러서 결과를 확인해 주세요.
        </p>
      )}
      {appeals.length === 0 && (
        <p className={styles.muted}>아직 신청한 문제가 없어요. AI가 질문하기에서 채점 결과가 이상하면 신청해 주세요.</p>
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

/** 학생의 이의신청 내역. 아직 보지 않은 결과를 먼저 알리고, 누르면 신청한 문제로 이동 */
export function AppealHistoryPage() {
  const user = useCurrentUser()
  const query = useApiQuery(`my-appeals:${user.id}`, fetchMyAppeals)

  return (
    <StudyLayout activeMenu="appeals">
      <h1 className={styles.title}>이의신청 내역</h1>
      {query.status === 'loading' && (
        <p className={styles.muted} role="status">
          이의신청 내역을 불러오고 있어요
        </p>
      )}
      {query.status === 'error' && (
        <p className={styles.error} role="alert">
          {errorMessage(query.error)}
        </p>
      )}
      {query.data && <AppealList appeals={query.data} />}
    </StudyLayout>
  )
}
