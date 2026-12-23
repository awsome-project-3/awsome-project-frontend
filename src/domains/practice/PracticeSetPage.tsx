import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router'
import { ApiError, errorMessage } from '../../api/client'
import { useApiQuery } from '../../api/useApiQuery'
import { Button } from '../../components/Button'
import { Tag } from '../../components/Tag'
import { fetchMyAppeals } from '../appeal/api'
import { AppealCard } from '../appeal/AppealCard'
import type { Appeal } from '../appeal/types'
import { StudyLayout } from '../study/layout/StudyLayout'
import { fetchPracticeSet, startPracticeSet, submitPracticeAnswer } from './api'
import { QuestionCard } from './QuestionCard'
import { ScoreCard } from './ScoreCard'
import styles from './practice.module.css'
import type { PracticeSet } from './types'

function PracticeSetView({ initial }: { initial: PracticeSet }) {
  const navigate = useNavigate()
  const [set, setSet] = useState(initial)
  const appealsQuery = useApiQuery(`appeals:${initial.id}`, fetchMyAppeals)
  // 신청하거나 결과를 다시 조회한 뒤의 최신 목록. 처음 조회한 목록보다 우선
  const [updatedAppeals, setUpdatedAppeals] = useState<Appeal[] | null>(null)
  const appeals = updatedAppeals ?? appealsQuery.data
  const [searchParams] = useSearchParams()
  // 이의신청 내역에서 고른 문제, 없으면 아직 답하지 않은 첫 문제부터 표시
  const [index, setIndex] = useState(() => {
    const linkedId = Number(searchParams.get('question'))
    const linked = initial.questions.findIndex((question) => question.id === linkedId)
    if (linked !== -1) return linked
    return Math.max(
      0,
      initial.questions.findIndex((question) => question.answer === null),
    )
  })
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const question = set.questions[index]

  function move(next: number) {
    setIndex(next)
    setSelectedId(null)
    setError(null)
  }

  async function submit() {
    if (selectedId === null) return
    setPending(true)
    setError(null)
    try {
      setSet(await submitPracticeAnswer(set.id, question.id, selectedId))
    } catch (err) {
      setError(errorMessage(err))
      // 다른 탭에서 먼저 제출한 문제. 저장된 채점 결과를 다시 조회
      if (err instanceof ApiError && err.code === 'PRACTICE_ALREADY_ANSWERED') {
        await fetchPracticeSet(set.id).then(setSet, () => undefined)
      }
    } finally {
      setPending(false)
    }
  }

  async function refreshAppeal() {
    const [nextAppeals, nextSet] = await Promise.all([fetchMyAppeals(), fetchPracticeSet(set.id)])
    setUpdatedAppeals(nextAppeals)
    setSet(nextSet)
  }

  async function restart() {
    setPending(true)
    setError(null)
    try {
      const next = await startPracticeSet(set.chapter_id)
      void navigate(`/practice/sets/${next.id}`)
    } catch (err) {
      setError(errorMessage(err))
      setPending(false)
    }
  }

  return (
    <>
      <div className={styles.tags}>
        <Tag>
          출제 범위: {set.chapter_no}. {set.chapter_title}
        </Tag>
        <Tag>
          객관식 {index + 1} / {set.total}
        </Tag>
      </div>
      <div className={styles.grid}>
        <div className={styles.main}>
          <QuestionCard
            key={question.id}
            number={index + 1}
            question={question}
            selectedId={selectedId}
            disabled={pending}
            onSelect={setSelectedId}
          />
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <div className={styles.actions}>
            <Button disabled={pending || index === 0} onClick={() => move(index - 1)}>
              이전 문제
            </Button>
            {question.answer === null ? (
              <Button variant="primary" disabled={pending || selectedId === null} onClick={() => void submit()}>
                {pending ? '채점 중' : '정답 제출'}
              </Button>
            ) : (
              set.finished_at && (
                <Button variant="primary" disabled={pending} onClick={() => void restart()}>
                  재응시하기
                </Button>
              )
            )}
            <Button
              disabled={pending || question.answer === null || index === set.questions.length - 1}
              onClick={() => move(index + 1)}
            >
              다음 문제
            </Button>
          </div>
        </div>
        <div className={styles.side}>
          <ScoreCard set={set} current={index} disabled={pending} onSelect={move} />
          {question.answer && appeals && (
            <AppealCard
              key={question.answer.id}
              answerId={question.answer.id}
              appeal={appeals.find((item) => item.answer_id === question.answer?.id)}
              onCreated={(created) => setUpdatedAppeals([created, ...appeals])}
              onRefresh={refreshAppeal}
            />
          )}
          {question.answer && appealsQuery.status === 'error' && (
            <p className={styles.error} role="alert">
              이의신청 내역을 불러오지 못했어요. 새로고침해 주세요.
            </p>
          )}
        </div>
      </div>
    </>
  )
}

/** 문제 풀이. 제출할 때마다 채점 현황과 해설을 갱신 */
export function PracticeSetPage() {
  const setId = Number(useParams().setId)
  const isValid = Number.isInteger(setId) && setId > 0
  const query = useApiQuery(isValid ? `practice-set:${setId}` : null, (signal) => fetchPracticeSet(setId, signal))

  return (
    <StudyLayout activeMenu="ai-question">
      <Link to="/practice" className={styles.back}>
        ← 단원 선택
      </Link>
      <h1 className={styles.title}>AI가 질문하기</h1>
      {!isValid && <p className={styles.status}>문제 풀이를 찾을 수 없어요.</p>}
      {isValid && query.status === 'loading' && <p className={styles.status}>문제를 불러오고 있어요.</p>}
      {query.status === 'error' && (
        <p className={styles.error} role="alert">
          {errorMessage(query.error)}
        </p>
      )}
      {query.data && <PracticeSetView key={query.data.id} initial={query.data} />}
    </StudyLayout>
  )
}
