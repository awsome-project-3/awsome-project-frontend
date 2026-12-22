import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router'
import { errorMessage } from '../../api/client'
import { Button } from '../../components/Button'
import styles from './auth.module.css'
import { useAuth } from './authContext'
import { AuthField } from './AuthField'
import { AuthPanel } from './AuthPanel'
import { homePath } from './homePath'

export function LoginPage() {
  const { user, login, logout } = useAuth()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (user) {
    const target = from ?? homePath(user.role)
    if (target !== '/login') return <Navigate to={target} replace />

    return (
      <AuthPanel title="로그인" lead={`${user.nickname}님의 역할에서 쓸 수 있는 화면이 아직 없어요.`}>
        <div className={styles.form}>
          <Button className={styles.submit} onClick={() => void logout()}>
            로그아웃
          </Button>
        </div>
      </AuthPanel>
    )
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPending(true)
    setError(null)
    try {
      // 로그인에 성공하면 user가 바뀌어 위의 Navigate로 이동
      await login({ email: email.trim(), password })
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setPending(false)
    }
  }

  return (
    <AuthPanel
      title="로그인"
      lead={
        <>
          회원이 아니신가요? <Link to="/signup">회원가입하기</Link>
        </>
      }
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <AuthField
          label="이메일"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <AuthField
          label="비밀번호"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <Button type="submit" variant="primary" className={styles.submit} disabled={pending}>
          {pending ? '로그인하고 있어요' : '로그인하기'}
        </Button>
      </form>
    </AuthPanel>
  )
}
