import { useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { errorMessage } from '../../api/client'
import { useApiQuery } from '../../api/useApiQuery'
import { Button } from '../../components/Button'
import { Card } from '../../components/Card'
import { useCurrentUser } from '../auth/useCurrentUser'
import { StudyLayout } from '../study/layout/StudyLayout'
import { AppealDetail } from './AppealDetail'
import { AppealStatusBadge } from './AppealStatusBadge'
import { fetchMyAppeals } from './api'
import { loadSeenAppeals } from './appealStorage'
import styles from './appealHistory.module.css'
import { isFinished } from './types'
import type { Appeal } from './types'

/** 문제 풀이에서 들어왔을 때 펼친 신청이 화면 밖에 있으면 스크롤 */
const scrollToItem = (element: HTMLLIElement | null) => element?.scrollIntoView({ block: 'nearest' })

function AppealList({ initial }: { initial: Appeal[] }) {
  const [appeals, setAppeals] = useState(initial)
  const [params, setParams] = useSearchParams()
  const openId = Number(params.get('id'))
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // 결과를 펼쳐도 목록 순서가 바뀌지 않도록 처음 들어왔을 때의 기록으로 정렬
  const [seenAtFirst] = useState(loadSeenAppeals)
  const seen = loadSeenAppeals()
  const isNew = (appeal: Appeal) => isFinished(appeal) && appeal.id !== openId && !seen.includes(appeal.id)
  const wasNew = (appeal: Appeal) => isFinished(appeal) && !seenAtFirst.includes(appeal.id)
  const newCount = appeals.filter(isNew).length

  async function refresh() {
    setPending(true)
    setError(null)
    try {
      setAppeals(await fetchMyAppeals())
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setPending(false)
    }
  }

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
          .sort((a, b) => Number(wasNew(b)) - Number(wasNew(a)))
          .map((appeal) => {
            const isOpen = appeal.id === openId
            return (
              <li key={appeal.id} ref={isOpen ? scrollToItem : undefined}>
                <button
                  type="button"
                  className={styles.item}
                  aria-expanded={isOpen}
                  onClick={() => {
                    setError(null)
                    setParams(isOpen ? {} : { id: String(appeal.id) }, { replace: true })
                  }}
                >
                  <span className={styles.stem}>{appeal.stem}</span>
                  {isNew(appeal) && <strong className={styles.new}>새 결과</strong>}
                  <span className={styles.muted}>{new Date(appeal.created_at).toLocaleDateString('ko-KR')} 신청</span>
                  <AppealStatusBadge appeal={appeal} />
                </button>
                {isOpen && (
                  <div className={styles.detail}>
                    <AppealDetail appeal={appeal}>
                      {error && (
                        <p className={styles.error} role="alert">
                          {error}
                        </p>
                      )}
                      <div className={styles.actions}>
                        {!isFinished(appeal) && (
                          <Button disabled={pending} onClick={() => void refresh()}>
                            {pending ? '확인 중' : '결과 새로 확인'}
                          </Button>
                        )}
                        <Link to={`/practice/sets/${appeal.set_id}?question=${appeal.question_id}`}>문제 보기</Link>
                      </div>
                    </AppealDetail>
                  </div>
                )}
              </li>
            )
          })}
      </ul>
    </Card>
  )
}

/** 학생의 이의신청 내역. 아직 보지 않은 결과를 먼저 알리고, 누르면 같은 화면에서 결과를 펼침. 펼친 신청은 주소의 id로 구분 */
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
      {query.data && <AppealList initial={query.data} />}
    </StudyLayout>
  )
}
