import { useState, type FormEvent } from 'react'
import { Navigate, useLocation } from 'react-router'
import { errorMessage } from '../../api/client'
import { Button } from '../../components/Button'
import { SiteLayout } from '../../components/layout/SiteLayout'
import styles from './auth.module.css'
import { useAuth } from './authContext'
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
    <SiteLayout>
      <main className={styles.page}>
        {user ? (
          <div className={styles.card}>
            <h1 className={styles.title}>준비 중인 화면이에요</h1>
            <p className={styles.notice}>{user.nickname}님의 역할에서 쓸 수 있는 화면이 아직 없어요.</p>
            <Button onClick={() => void logout()}>로그아웃</Button>
          </div>
        ) : (
          <form className={styles.card} onSubmit={handleSubmit}>
            <h1 className={styles.title}>로그인</h1>
            <label className={styles.field}>
              이메일
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className={styles.field}>
              비밀번호
              <input
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
            {error && (
              <p className={styles.error} role="alert">
                {error}
              </p>
            )}
            <Button type="submit" variant="primary" className={styles.submit} disabled={pending}>
              {pending ? '로그인하고 있어요' : '로그인'}
            </Button>
          </form>
        )}
      </main>
    </SiteLayout>
  )
}
