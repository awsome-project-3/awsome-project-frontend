import styles from './practice.module.css'
import type { PracticeQuestion } from './types'

interface QuestionCardProps {
  number: number
  question: PracticeQuestion
  selectedId: number | null
  disabled: boolean
  onSelect: (optionId: number) => void
}

/** 문제와 선택지. 제출한 문제는 정답과 해설까지 표시 */
export function QuestionCard({ number, question, selectedId, disabled, onSelect }: QuestionCardProps) {
  const { answer } = question
  const checkedId = answer?.selected_option_id ?? selectedId

  return (
    <section className={styles.card} aria-label={`문제 ${number}`}>
      <p className={styles.number}>문제 {number}</p>
      <h2 className={styles.stem} id={`question-${question.id}`}>
        {question.stem}
      </h2>
      <div className={styles.options} role="radiogroup" aria-labelledby={`question-${question.id}`}>
        {question.options.map((option) => {
          const isAnswer = option.id === answer?.correct_option_id
          const isMine = answer !== null && !isAnswer && option.id === answer.selected_option_id
          // 이의신청이 승인되면 고른 답이 문제의 정답과 달라도 맞힌 답
          const isAccepted = isMine && answer.is_correct
          const isWrong = isMine && !answer.is_correct
          return (
            <label
              key={option.id}
              className={`${styles.option} ${isAnswer || isAccepted ? styles.correct : ''} ${isWrong ? styles.wrong : ''}`}
            >
              <input
                type="radio"
                name={`question-${question.id}`}
                checked={option.id === checkedId}
                disabled={disabled || answer !== null}
                onChange={() => onSelect(option.id)}
              />
              <span className={styles.optionNo}>{option.label}</span>
              <span className={styles.optionBody}>{option.body}</span>
              {isAnswer && <strong className={styles.correctText}>정답</strong>}
              {isAccepted && <strong className={styles.correctText}>정정된 정답</strong>}
              {isWrong && <strong className={styles.wrongText}>내가 고른 답</strong>}
            </label>
          )
        })}
      </div>
      {answer && (
        <div className={styles.explanation} role="status">
          <h3 className={answer.is_correct ? styles.correctText : styles.wrongText}>
            {answer.is_correct ? '맞았어요' : '틀렸어요'}
          </h3>
          <dl>
            {question.options.map((option) => {
              const text = answer.explanations.find((item) => item.option_id === option.id)?.explanation
              return (
                text && (
                  <div key={option.id} className={styles.explanationRow}>
                    <dt>
                      {option.label}번{option.id === answer.correct_option_id && ' (정답)'}
                    </dt>
                    <dd>{text}</dd>
                  </div>
                )
              )
            })}
          </dl>
        </div>
      )}
    </section>
  )
}
