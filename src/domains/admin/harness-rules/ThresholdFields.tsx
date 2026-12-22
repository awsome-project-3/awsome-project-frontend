import styles from './harnessRules.module.css'
import type { RuleThreshold } from './types'

interface ThresholdFieldsProps {
  value: RuleThreshold
  onChange: (value: RuleThreshold) => void
}

export function ThresholdFields({ value, onChange }: ThresholdFieldsProps) {
  const set = (changes: Partial<RuleThreshold>) => onChange({ ...value, ...changes })

  return (
    <>
      <label>
        학습자에게 보일 문구
        <textarea
          rows={2}
          maxLength={1000}
          required
          value={value.block_message}
          onChange={(event) => set({ block_message: event.target.value })}
        />
      </label>
      {value.criteria !== undefined && (
        <label>
          차단할 답변의 기준 (AI 판정)
          <textarea
            rows={4}
            maxLength={1000}
            required
            value={value.criteria}
            onChange={(event) => set({ criteria: event.target.value })}
          />
        </label>
      )}
      {value.exam_only !== undefined && (
        <label className={styles.check}>
          <input
            type="checkbox"
            checked={value.exam_only}
            onChange={(event) => set({ exam_only: event.target.checked })}
          />
          시험 중에만 적용
        </label>
      )}
      {value.block_phrases && (
        <label>
          추가로 차단할 문구 (한 줄에 하나)
          <textarea
            rows={3}
            value={value.block_phrases.join('\n')}
            onChange={(event) => set({ block_phrases: event.target.value.split('\n') })}
          />
        </label>
      )}
      {value.allow_phrases && (
        <label>
          검사에서 제외할 문구 (한 줄에 하나)
          <textarea
            rows={3}
            value={value.allow_phrases.join('\n')}
            onChange={(event) => set({ allow_phrases: event.target.value.split('\n') })}
          />
        </label>
      )}
      {value.max_tokens !== undefined && (
        <label>
          요청당 토큰 상한
          <input
            type="number"
            min={1}
            step={1}
            required
            value={value.max_tokens || ''}
            onChange={(event) => set({ max_tokens: Number(event.target.value) })}
          />
        </label>
      )}
    </>
  )
}
