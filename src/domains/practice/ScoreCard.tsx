import { Card } from '../../components/Card'
import { Tag } from '../../components/Tag'
import styles from './practice.module.css'
import type { PracticeQuestion, PracticeSet } from './types'

interface ScoreCardProps {
  set: PracticeSet
  current: number
  disabled: boolean
  onSelect: (index: number) => void
}

function resultText({ answer }: PracticeQuestion) {
  if (answer === null) return '미제출'
  return answer.is_correct ? '정답' : '오답'
}

function resultClass({ answer }: PracticeQuestion) {
  if (answer === null) return styles.muted
  return answer.is_correct ? styles.correctText : styles.wrongText
}

/** 문제별 채점 결과와 지금 보는 문제의 기준 문서 */
export function ScoreCard({ set, current, disabled, onSelect }: ScoreCardProps) {
  // 답을 제출한 문제와 아직 답하지 않은 첫 문제까지만 이동 가능
  const firstUnanswered = set.questions.findIndex((question) => question.answer === null)
  const sources = set.questions[current].answer?.sources ?? null

  return (
    <Card
      title="채점 현황"
      action={
        <span className={styles.muted}>
          맞힌 문제 {set.correct_count} / {set.total}
        </span>
      }
    >
      <ul className={styles.results}>
        {set.questions.map((question, index) => (
          <li key={question.id}>
            <button
              type="button"
              className={styles.result}
              aria-current={index === current}
              disabled={disabled || (firstUnanswered !== -1 && index > firstUnanswered)}
              onClick={() => onSelect(index)}
            >
              <span className={styles.resultStem}>
                {index + 1}. {question.stem}
              </span>
              <strong className={resultClass(question)}>{resultText(question)}</strong>
            </button>
          </li>
        ))}
      </ul>
      <div className={styles.sources}>
        <h3 className={styles.sourcesTitle}>기준 문서</h3>
        {sources === null ? (
          <p className={styles.muted}>답을 제출하면 이 문제의 기준 문서를 볼 수 있어요.</p>
        ) : (
          <ul className={styles.sourceList}>
            {sources.map((source) => (
              <li key={`${source.section_id}-${source.heading}`}>
                <Tag>
                  {source.section_no} {source.section_title}
                </Tag>
                {source.heading && <p className={styles.muted}>{source.heading}</p>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </Card>
  )
}
