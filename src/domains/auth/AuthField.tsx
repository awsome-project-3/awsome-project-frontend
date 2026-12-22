import { useId, type InputHTMLAttributes } from 'react'
import styles from './auth.module.css'

interface AuthFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'placeholder'> {
  label: string
  /** 입력 규칙 안내 */
  hint?: string
  error?: string
}

/** 이름을 입력창 안에 표시하는 입력 항목. 오류가 있으면 안내 대신 오류를 표시 */
export function AuthField({ label, hint, error, ...props }: AuthFieldProps) {
  const messageId = useId()
  const message = error ?? hint

  return (
    <div className={styles.field}>
      <input
        {...props}
        className={styles.input}
        aria-label={label}
        placeholder={label}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
      />
      {message && (
        <p id={messageId} className={error ? styles.error : styles.hint}>
          {message}
        </p>
      )}
    </div>
  )
}
