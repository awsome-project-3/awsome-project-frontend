import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { errorMessage } from '../../api/client'
import { Button } from '../../components/Button'
import { signup } from './api'
import styles from './auth.module.css'
import { useAuth } from './authContext'
import { AuthField } from './AuthField'
import { AuthPanel } from './AuthPanel'
import { homePath } from './homePath'
import {
  EMAIL_MAX_LENGTH,
  NICKNAME_MAX_LENGTH,
  PASSWORD_HINT,
  PASSWORD_MAX_LENGTH,
  toSignupErrors,
  validateSignup,
  type SignupErrors,
  type SignupForm,
} from './signupRules'
import type { SignupRequest } from './types'

const ROLE_OPTIONS: readonly { value: SignupRequest['role']; label: string; description: string }[] = [
  { value: 'STUDENT', label: '수강생', description: '강의를 듣고 문제를 풀어요' },
  { value: 'INSTRUCTOR', label: '강사', description: '강의를 올리고 관리해요' },
]

// 약관 본문과 동의 기록 API가 생기면 링크와 전송 추가
const REQUIRED_TERMS = ['만 14세 이상입니다.', 'AWSome 이용약관에 동의', '개인정보 수집 및 이용에 동의'] as const

const EMPTY_FORM: SignupForm = { email: '', nickname: '', password: '', passwordConfirm: '', role: null }

export function SignupPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()

  const [form, setForm] = useState(EMPTY_FORM)
  const [agreed, setAgreed] = useState<readonly string[]>([])
  const [errors, setErrors] = useState<SignupErrors>({})
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)

  const allAgreed = agreed.length === REQUIRED_TERMS.length

  if (user) return <Navigate to={homePath(user.role)} replace />

  function update<K extends keyof SignupForm>(key: K, value: SignupForm[K]) {
    setForm((current) => ({ ...current, [key]: value }))
    setErrors((current) => ({ ...current, [key]: undefined }))
  }

  function updateAgreed(next: readonly string[]) {
    setAgreed(next)
    setErrors((current) => ({ ...current, terms: undefined }))
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const nextErrors = validateSignup(form, allAgreed)
    setErrors(nextErrors)
    setSubmitError(null)
    if (Object.keys(nextErrors).length > 0 || !form.role) return

    const email = form.email.trim()
    setPending(true)
    try {
      await signup({ email, nickname: form.nickname.trim(), password: form.password, role: form.role })
    } catch (err) {
      const fieldErrors = toSignupErrors(err)
      if (fieldErrors) setErrors(fieldErrors)
      else setSubmitError(errorMessage(err))
      setPending(false)
      return
    }

    try {
      // 로그인에 성공하면 user가 바뀌어 위의 Navigate로 이동
      await login({ email, password: form.password })
    } catch {
      // 가입은 끝났으므로 로그인 화면에서 직접 로그인
      navigate('/login', { replace: true })
    }
  }

  return (
    <AuthPanel
      title="회원가입"
      lead={
        <>
          이미 회원이신가요? <Link to="/login">로그인하기</Link>
        </>
      }
    >
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <AuthField
          label="이메일"
          type="email"
          autoComplete="email"
          maxLength={EMAIL_MAX_LENGTH}
          required
          value={form.email}
          error={errors.email}
          onChange={(e) => update('email', e.target.value)}
        />
        <AuthField
          label="닉네임"
          type="text"
          autoComplete="nickname"
          maxLength={NICKNAME_MAX_LENGTH}
          required
          value={form.nickname}
          error={errors.nickname}
          onChange={(e) => update('nickname', e.target.value)}
        />
        <AuthField
          label="비밀번호"
          type="password"
          autoComplete="new-password"
          maxLength={PASSWORD_MAX_LENGTH}
          required
          value={form.password}
          hint={PASSWORD_HINT}
          error={errors.password}
          onChange={(e) => update('password', e.target.value)}
        />
        <AuthField
          label="비밀번호 확인"
          type="password"
          autoComplete="new-password"
          maxLength={PASSWORD_MAX_LENGTH}
          required
          value={form.passwordConfirm}
          error={errors.passwordConfirm}
          onChange={(e) => update('passwordConfirm', e.target.value)}
        />

        <fieldset className={styles.fieldset}>
          <legend>가입할 역할</legend>
          <div className={styles.roles}>
            {ROLE_OPTIONS.map((option) => (
              <label key={option.value} className={styles.role}>
                <input
                  type="radio"
                  name="role"
                  value={option.value}
                  checked={form.role === option.value}
                  onChange={() => update('role', option.value)}
                />
                <strong>{option.label}</strong>
                <span>{option.description}</span>
              </label>
            ))}
          </div>
          {errors.role && <p className={styles.error}>{errors.role}</p>}
        </fieldset>

        <fieldset className={styles.fieldset}>
          <legend className={styles.srOnly}>약관 동의</legend>
          <label className={`${styles.check} ${styles.checkAll}`}>
            <input
              type="checkbox"
              checked={allAgreed}
              onChange={(e) => updateAgreed(e.target.checked ? REQUIRED_TERMS : [])}
            />
            전체 약관 동의
          </label>
          {REQUIRED_TERMS.map((term) => (
            <label key={term} className={styles.check}>
              <input
                type="checkbox"
                checked={agreed.includes(term)}
                onChange={(e) =>
                  updateAgreed(e.target.checked ? [...agreed, term] : agreed.filter((item) => item !== term))
                }
              />
              [필수] {term}
            </label>
          ))}
          {errors.terms && <p className={styles.error}>{errors.terms}</p>}
        </fieldset>

        {submitError && (
          <p className={styles.error} role="alert">
            {submitError}
          </p>
        )}
        <Button type="submit" variant="primary" className={styles.submit} disabled={pending}>
          {pending ? '가입하고 있어요' : '가입하기'}
        </Button>
      </form>
    </AuthPanel>
  )
}
