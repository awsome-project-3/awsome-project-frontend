import { useCurrentUser } from '../../auth/useCurrentUser'
import type { CourseProgressSummary } from '../courseProgress'
import styles from '../dashboard.module.css'

function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest}분`
  return rest === 0 ? `${hours}시간` : `${hours}시간 ${rest}분`
}

interface MyInfoSummaryProps {
  /** 가장 최근에 신청한 강의의 진도. 불러오는 중이거나 수강 강의가 없으면 null */
  summary: CourseProgressSummary | null
  remainingMinutes: number | null
}

/** 내 정보: 이름·이메일과 완료 단원·섹션, 남은 학습 시간. 홈 카드와 내 정보 화면이 함께 씀 */
export function MyInfoSummary({ summary, remainingMinutes }: MyInfoSummaryProps) {
  const user = useCurrentUser()
  return (
    <>
      <div className={styles.profile}>
        <strong>{user.nickname}</strong>
        <span>{user.email}</span>
      </div>
      <dl className={styles.facts}>
        <div>
          <dt>완료한 단원</dt>
          <dd>{summary ? `${summary.completedChapters} / ${summary.totalChapters}` : '-'}</dd>
        </div>
        <div>
          <dt>완료한 섹션</dt>
          <dd>{summary ? `${summary.completedSections} / ${summary.totalSections}` : '-'}</dd>
        </div>
        <div>
          <dt>남은 학습 시간</dt>
          <dd>{remainingMinutes === null ? '-' : formatMinutes(remainingMinutes)}</dd>
        </div>
      </dl>
    </>
  )
}
