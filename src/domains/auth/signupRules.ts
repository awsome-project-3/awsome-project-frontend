import { ApiError } from '../../api/client'
import type { SignupRequest } from './types'

// 백엔드 입력 규칙과 같은 값 (app/domains/auth/schemas.py)
export const EMAIL_MAX_LENGTH = 254
export const NICKNAME_MAX_LENGTH = 50
export const PASSWORD_MAX_LENGTH = 128
const PASSWORD_MIN_LENGTH = 15

export const PASSWORD_HINT = `${PASSWORD_MIN_LENGTH}자 이상, 영문·숫자·특수문자를 모두 넣어 주세요.`

export interface SignupForm extends Omit<SignupRequest, 'role'> {
  passwordConfirm: string
  role: SignupRequest['role'] | null
}

export type SignupErrors = Partial<Record<keyof SignupForm | 'terms', string>>

const FIELD_MESSAGES: Record<keyof SignupRequest, string> = {
  email: '이메일 주소를 확인해 주세요.',
  nickname: '닉네임을 입력해 주세요.',
  password: PASSWORD_HINT,
  role: '가입할 역할을 선택해 주세요.',
}

function isValidPassword(password: string) {
  return (
    password.length >= PASSWORD_MIN_LENGTH &&
    password.length <= PASSWORD_MAX_LENGTH &&
    /[A-Za-z]/.test(password) &&
    /[0-9]/.test(password) &&
    // ASCII 특수문자. 공백은 제외
    /[!-/:-@[-`{-~]/.test(password)
  )
}

/** 제출 전 입력 검사. 최종 검사는 백엔드에서 수행 */
export function validateSignup(form: SignupForm, hasRequiredTerms: boolean): SignupErrors {
  const errors: SignupErrors = {}
  if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errors.email = FIELD_MESSAGES.email
  if (!form.nickname.trim()) errors.nickname = FIELD_MESSAGES.nickname
  if (!isValidPassword(form.password)) errors.password = FIELD_MESSAGES.password
  if (!form.passwordConfirm || form.password !== form.passwordConfirm) {
    errors.passwordConfirm = '비밀번호가 서로 달라요.'
  }
  if (!form.role) errors.role = FIELD_MESSAGES.role
  if (!hasRequiredTerms) errors.terms = '필수 항목에 모두 동의해 주세요.'
  return errors
}

/** 백엔드 오류를 입력 항목별 안내로 변환. 특정 항목의 오류가 아니면 null */
export function toSignupErrors(error: unknown): SignupErrors | null {
  if (!(error instanceof ApiError)) return null
  if (error.code === 'AUTH_EMAIL_ALREADY_REGISTERED') return { email: error.message }
  if (error.code !== 'AUTH_INVALID_REQUEST' || !Array.isArray(error.detail)) return null

  // detail 예시: [{ loc: ['body', 'email'], msg: '...' }]
  const errors: SignupErrors = {}
  for (const item of error.detail as { loc?: unknown[] }[]) {
    const field = item.loc?.[1]
    if (typeof field === 'string' && field in FIELD_MESSAGES) {
      const key = field as keyof SignupRequest
      errors[key] = FIELD_MESSAGES[key]
    }
  }
  return Object.keys(errors).length > 0 ? errors : null
}
