import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { errorMessage } from '../../api/client'
import { useApiQuery } from '../../api/useApiQuery'
import { StatusBadge } from '../../components/StatusBadge'
import { Tag } from '../../components/Tag'
import { StudyLayout } from '../study/layout/StudyLayout'
import { fetchExamResult } from './api'
import { formatDateTime } from './format'
import styles from './mockExam.module.css'
import type { ResultQuestion } from './types'

type Filter = 'all' | 'wrong'

export function ExamResultPage() {
  const sessionId = useParams().sessionId ?? ''
  const query = useApiQuery(`result:${sessionId}`, (signal) => fetchExamResult(sessionId, signal))
  const [filter, setFilter] = useState<Filter>('all')

  if (query.status === 'loading') {
    return (
      <StudyLayout activeMenu="mock-exam">
        <p className={styles.status} role="status">
          결과를 불러오고 있어요
        </p>
      </StudyLayout>
    )
  }
  if (query.status === 'error') {
    return (
      <StudyLayout activeMenu="mock-exam">
        <p className={styles.errorText} role="alert">
          {errorMessage(query.error)} <Link to="/exams">시험 목록</Link>
        </p>
      </StudyLayout>
    )
  }

  const result = query.data
  const questions = filter === 'wrong' ? result.questions.filter((q) => !q.is_correct) : result.questions

  return (
    <StudyLayout activeMenu="mock-exam">
      <h1 className={styles.pageTitle}>{result.exam_title} 결과</h1>
      <section className={styles.scoreCard} aria-label="점수">
        <div>
          <p className={styles.score}>
            {result.score}
            <span className={styles.scoreUnit}>점</span>
          </p>
          <StatusBadge tone={result.passed ? 'success' : 'error'} label={result.passed ? '합격' : '불합격'} />
        </div>
        <dl className={styles.scoreFacts}>
          <dt>채점 문항 정답</dt>
          <dd>
            {result.correct_count} / {result.scored_count}
          </dd>
          <dt>합격 기준</dt>
          <dd>정답률 {result.pass_score}% 이상</dd>
          <dt>종료</dt>
          <dd>
            {formatDateTime(result.ended_at)} · {result.status === 'TIMED_OUT' ? '시간 종료' : '제출'}
          </dd>
        </dl>
        <p className={styles.disclaimer}>
          모의시험 기준이며 실제 합격을 보장하지 않아요. 비채점 문항은 점수에 들어가지 않아요.
        </p>
      </section>

      <div className={styles.resultToolbar}>
        <div className={styles.tabs} role="tablist">
          {(['all', 'wrong'] as const).map((key) => (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={filter === key}
              className={styles.tab}
              onClick={() => setFilter(key)}
            >
              {key === 'all' ? `전체 ${result.questions.length}` : `틀린 문항 ${result.questions.filter((q) => !q.is_correct).length}`}
            </button>
          ))}
        </div>
        <Link className={styles.linkOutline} to="/exams">
          시험 목록
        </Link>
      </div>

      <ol className={styles.resultList}>
        {questions.map((q) => (
          <ResultItem key={q.question_id} question={q} />
        ))}
      </ol>
    </StudyLayout>
  )
}

function ResultItem({ question }: { question: ResultQuestion }) {
  const unanswered = question.selected_option_ids.length === 0
  // 복수 정답 문항에서 일부만 골랐을 때 빠뜨린 정답을 빨간색으로 구분. 미응답은 정답만 표시
  const isMultiAnswer = question.options.filter((o) => o.is_correct).length > 1
  // 해설은 선택지 단위. 해설이 있는 선택지만 모아 보여 줌
  const explained = question.options.filter((o) => o.explanation)
  return (
    <li className={styles.resultItem}>
      <header className={styles.questionHeader}>
        <h2>문항 {question.question_no}</h2>
        <StatusBadge
          tone={question.is_correct ? 'success' : 'error'}
          label={question.is_correct ? '정답' : unanswered ? '미응답' : '오답'}
        />
        {!question.is_scored && <Tag>비채점</Tag>}
      </header>
      <p className={styles.stem}>{question.stem}</p>
      <ul className={styles.resultOptions}>
        {question.options.map((o) => {
          const mine = question.selected_option_ids.includes(o.option_id)
          const missed = isMultiAnswer && !unanswered && o.is_correct && !mine
          return (
            <li
              key={o.option_id}
              className={`${styles.option} ${o.is_correct && !missed ? styles.optionCorrect : ''} ${
                missed || (mine && !o.is_correct) ? styles.optionWrong : ''
              }`}
            >
              <span className={styles.optionLabel}>{o.label}</span>
              <span>{o.body}</span>
              <span className={styles.optionMarks}>
                {o.is_correct && (missed ? '고르지 않은 정답' : '정답')}
                {mine && ' · 내 답'}
              </span>
            </li>
          )
        })}
      </ul>
      {explained.length > 0 && (
        <details className={styles.explanation}>
          <summary>해설 보기</summary>
          {explained.map((o) => (
            <p key={o.option_id}>
              <strong>{o.label}.</strong> {o.explanation}
            </p>
          ))}
        </details>
      )}
    </li>
  )
}
