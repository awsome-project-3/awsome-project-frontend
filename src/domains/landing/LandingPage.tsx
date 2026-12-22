import { useEffect, useRef, useState } from 'react'
import { Link, Navigate } from 'react-router'
import { SiteLayout } from '../../components/layout/SiteLayout'
import { useAuth } from '../auth/authContext'
import { homePath } from '../auth/homePath'
import { FeatureCards } from './FeatureCards'
import { CourseVisual, ExamVisual, ProgressVisual, QuestionVisual, TutorVisual } from './FeatureVisuals'
import styles from './landing.module.css'

const STUDY_STEPS = [
  {
    id: 'course',
    visual: <CourseVisual />,
    title: '시험 범위를 단원 순서대로',
    description: '단원을 작은 섹션으로 나눠, 어디까지 봤는지 놓치지 않고 이어서 공부해요.',
  },
  {
    id: 'tutor',
    visual: <TutorVisual />,
    title: '근거를 보여주는 AI 튜터',
    description: '강의를 보다 막히면 바로 물어보세요. 어떤 자료를 보고 답했는지 함께 알려줘요.',
  },
  {
    id: 'question',
    visual: <QuestionVisual />,
    title: '배운 단원은 AI 질문으로',
    description: '학습 자료를 근거로 만든 객관식 문제를 풀고, 헷갈리면 몇 번이든 다시 풀어요.',
  },
]

const APPEAL_STEPS = [
  { title: '이의신청', description: '푼 문제에서 바로 신청해요' },
  { title: 'AI 재검토', description: '근거 자료를 다시 확인해요' },
  { title: '강사 판단', description: '담당 강사가 직접 결정해요' },
  { title: '문제 정정', description: '잘못된 문제를 고쳐요' },
]

/** 첫 가입 버튼이 위로 지나가고 마지막 가입 버튼이 나오기 전까지만 true */
function useFloatingCta(enabled: boolean) {
  const firstRef = useRef<HTMLDivElement>(null)
  const lastRef = useRef<HTMLElement>(null)
  const [firstPassed, setFirstPassed] = useState(false)
  const [lastReached, setLastReached] = useState(false)

  useEffect(() => {
    if (!enabled || !firstRef.current || !lastRef.current) return
    // 감지 범위를 화면 아래·위로 늘려 빠르게 스크롤해도 '지나감'을 놓치지 않게 함
    const first = new IntersectionObserver(([entry]) => setFirstPassed(!entry.isIntersecting), {
      rootMargin: '0px 0px 100000px 0px',
    })
    const last = new IntersectionObserver(([entry]) => setLastReached(entry.isIntersecting), {
      rootMargin: '100000px 0px 0px 0px',
    })
    first.observe(firstRef.current)
    last.observe(lastRef.current)
    return () => {
      first.disconnect()
      last.disconnect()
    }
  }, [enabled])

  return { firstRef, lastRef, visible: firstPassed && !lastReached }
}

/** 로그인 전 첫 화면. 서비스 소개와 가입·로그인 안내 */
export function LandingPage() {
  const { user } = useAuth()
  const { firstRef, lastRef, visible } = useFloatingCta(!user)
  if (user) return <Navigate to={homePath(user.role)} replace />

  return (
    <SiteLayout
      width="wide"
      headerEnd={
        <div className={styles.headerEnd}>
          <Link to="/login" className={styles.textLink}>
            로그인
          </Link>
          <Link to="/signup" className={styles.smallButton}>
            회원가입
          </Link>
        </div>
      }
    >
      <main>
        <section className={styles.intro}>
          <h1 className={styles.hero}>
            <span className={styles.heroLead}>AWSome에서는</span> <span>AWS가 쉬워진다</span>
          </h1>
          <p className={styles.tagline}>강의부터 AI 튜터, 모의시험까지 한곳에서</p>
          <FeatureCards />
          <div className={styles.actions} ref={firstRef}>
            <Link to="/signup" className={styles.primary}>
              회원가입하고 시작하기
            </Link>
            <p>
              이미 회원이신가요? <Link to="/login">로그인하기</Link>
            </p>
          </div>
        </section>

        <section className={styles.section}>
          <h2 className={styles.heading}>
            배우고, 묻고, 풀어보고
            <em>한 단원이 끝까지 내 것으로</em>
          </h2>
          <ul className={styles.steps}>
            {STUDY_STEPS.map((step) => (
              <li key={step.id} id={step.id} className={styles.step}>
                {step.visual}
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${styles.section} ${styles.tinted}`}>
          <div id="exam" className={styles.row}>
            <div>
              <h2 className={styles.heading}>
                시험 전에
                <em>진짜처럼 한 번 더</em>
              </h2>
              <p className={styles.lead}>
                제한 시간 안에 풀고, 제출하면 한 번에 채점해요. 시험 중에는 AI 튜터도 정답을 알려주지 않아요.
              </p>
            </div>
            <ExamVisual />
          </div>
          <div id="progress" className={`${styles.row} ${styles.reverse}`}>
            <div>
              <h2 className={styles.heading}>
                다음에 볼 단원이
                <em>바로 보이게</em>
              </h2>
              <p className={styles.lead}>
                단원별 진도와 정답률을 모아 보여줘요. 약한 단원부터 다시 보면 돼요.
              </p>
            </div>
            <ProgressVisual />
          </div>
        </section>

        <section id="appeal" className={styles.section}>
          <h2 className={styles.heading}>
            문제가 이상하다면
            <em>강사가 다시 봅니다</em>
          </h2>
          <ol className={styles.flow}>
            {APPEAL_STEPS.map((step, index) => (
              <li key={step.title}>
                <span aria-hidden="true">{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.closing} ref={lastRef}>
          <h2>오늘 첫 단원부터 시작해요</h2>
          <Link to="/signup" className={styles.primary}>
            회원가입하고 시작하기
          </Link>
        </section>
      </main>

      {visible && (
        <Link to="/signup" className={`${styles.primary} ${styles.floating}`}>
          회원가입하고 시작하기
        </Link>
      )}
    </SiteLayout>
  )
}
