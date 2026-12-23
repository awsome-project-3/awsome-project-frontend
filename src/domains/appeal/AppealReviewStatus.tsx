import { errorMessage } from '../../api/client'
import { Button } from '../../components/Button'
import styles from './appealReview.module.css'

/** 신청 목록을 불러오는 중이거나 실패했을 때 표시 */
export function AppealReviewStatus({ error, onRetry }: { error: Error | undefined; onRetry: () => void }) {
  if (!error) {
    return (
      <p className={styles.status} role="status">
        이의신청을 불러오고 있어요
      </p>
    )
  }
  return (
    <div className={styles.status} role="alert">
      <p>{errorMessage(error)}</p>
      <Button onClick={onRetry}>다시 시도</Button>
    </div>
  )
}
