import { useCallback, useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router'
import { ApiError, errorMessage } from '../../api/client'
import { Button } from '../../components/Button'
import { StudyLayout } from '../study/layout/StudyLayout'
import { fetchExamSession, saveAnswer, submitExamSession } from './api'
import { formatRemaining } from './format'
import styles from './mockExam.module.css'
import type { ExamQuestion, ExamSessionDetail } from './types'
import { CameraPreview } from './yolo/CameraPreview'
import { useYoloReporter } from './yolo/useYoloReporter'
import { useExamYolo } from './yolo/yoloContext'

type SaveState = 'saving' | 'saved' | 'error'

/** 남은 시간이 이 아래로 내려가면 타이머를 강조 */
const WARNING_SECONDS = 5 * 60

export function ExamSessionPage() {
  const sessionId = useParams().sessionId ?? ''
  const navigate = useNavigate()
  const yolo = useExamYolo()
  const [detail, setDetail] = useState<ExamSessionDetail | null>(null)
  const [loadError, setLoadError] = useState<unknown>(null)
  const [answers, setAnswers] = useState<Map<number, number[]>>(new Map())
  const [saveStates, setSaveStates] = useState<Map<number, SaveState>>(new Map())
  const [current, setCurrent] = useState(0)
  const [remaining, setRemaining] = useState<number | null>(null)
  const [confirming, setConfirming] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<unknown>(null)
  // 서버 시각 - 브라우저 시각. 응시 PC 시계가 틀려도 남은 시간은 서버 기준으로 셈
  const clockOffset = useRef(0)
  // 문항별 저장 요청을 순서대로 보내 늦게 도착한 이전 답이 새 답을 덮지 않게 함
  const saveChains = useRef(new Map<number, Promise<unknown>>())
  const submittedRef = useRef(false)

  const goResult = useCallback(
    () => navigate(`/exam-sessions/${sessionId}/result`, { replace: true }),
    [navigate, sessionId],
  )

  useEffect(() => {
    const controller = new AbortController()
    fetchExamSession(sessionId, controller.signal).then(
      (data) => {
        if (data.status !== 'IN_PROGRESS') {
          goResult()
          return
        }
        clockOffset.current = Date.parse(data.server_time) - Date.now()
        setDetail(data)
        setAnswers(new Map(data.answers.map((a) => [a.question_id, a.option_ids])))
        setRemaining(data.remaining_seconds)
      },
      (error: unknown) => {
        if (!controller.signal.aborted) setLoadError(error)
      },
    )
    return () => controller.abort()
  }, [sessionId, goResult])

  // 새로고침 등으로 카메라가 꺼진 채 들어오면 다시 켬. 실패하면 화면에 안내하고 서버에는 장치 이상으로 보고
  const { camera, startCamera } = yolo
  useEffect(() => {
    if (detail && camera === 'IDLE') void startCamera()
  }, [detail, camera, startCamera])

  useYoloReporter(detail ? sessionId : null, goResult)

  const submit = useCallback(async () => {
    if (submittedRef.current) return
    submittedRef.current = true
    setSubmitting(true)
    setSubmitError(null)
    try {
      await Promise.allSettled(saveChains.current.values())
      await submitExamSession(sessionId)
      goResult()
    } catch (error) {
      submittedRef.current = false
      setSubmitting(false)
      setSubmitError(error)
    }
  }, [sessionId, goResult])

  useEffect(() => {
    if (!detail) return
    const expiresAt = Date.parse(detail.expires_at)
    const tick = () => {
      const left = (expiresAt - (Date.now() + clockOffset.current)) / 1000
      setRemaining(Math.max(0, left))
      if (left <= 0) void submit()  // 시간이 끝나면 자동 제출. 서버가 TIMED_OUT으로 채점
    }
    tick()
    const timer = window.setInterval(tick, 1000)
    return () => window.clearInterval(timer)
  }, [detail, submit])

  function choose(question: ExamQuestion, optionId: number) {
    const before = answers.get(question.question_id) ?? []
    let next: number[]
    if (question.select_count === 1) {
      next = [optionId]
    } else if (before.includes(optionId)) {
      next = before.filter((id) => id !== optionId)
    } else {
      if (before.length >= question.select_count) return
      next = [...before, optionId]
    }
    const qid = question.question_id
    setAnswers((prev) => new Map(prev).set(qid, next))
    setSaveStates((prev) => new Map(prev).set(qid, 'saving'))

    const previous = saveChains.current.get(qid) ?? Promise.resolve()
    const request = previous
      .catch(() => undefined)
      .then(() => saveAnswer(sessionId, qid, next))
      .then(
        () => setSaveStates((prev) => new Map(prev).set(qid, 'saved')),
        (error: unknown) => {
          if (error instanceof ApiError && error.code === 'EXAM_SESSION_CLOSED') {
            goResult()
            return
          }
          setSaveStates((prev) => new Map(prev).set(qid, 'error'))
        },
      )
    saveChains.current.set(qid, request)
  }

  if (loadError) {
    return (
      <StudyLayout>
        <p className={styles.errorText} role="alert">
          {errorMessage(loadError)}
        </p>
      </StudyLayout>
    )
  }
  if (!detail || remaining === null) {
    return (
      <StudyLayout>
        <p className={styles.status} role="status">
          시험을 불러오고 있어요
        </p>
      </StudyLayout>
    )
  }

  const questions = detail.questions
  const question = questions[current]
  const selected = answers.get(question.question_id) ?? []
  const answeredCount = questions.filter((q) => (answers.get(q.question_id)?.length ?? 0) > 0).length
  const unanswered = questions.length - answeredCount
  const failedSaves = [...saveStates.entries()].filter(([, s]) => s === 'error').map(([qid]) => qid)
  const saveState = saveStates.get(question.question_id)

  return (
    <StudyLayout>
      <div className={styles.examBar}>
        <div>
          <h1 className={styles.examBarTitle}>{detail.exam_title}</h1>
          <p className={styles.muted}>
            답한 문항 {answeredCount} / {questions.length}
          </p>
        </div>
        <div
          className={remaining <= WARNING_SECONDS ? styles.timerWarning : styles.timer}
          role="timer"
          aria-label="남은 시간"
        >
          {formatRemaining(remaining)}
        </div>
        <CameraPreview compact />
        <Button variant="primary" onClick={() => setConfirming(true)} disabled={submitting}>
          제출하기
        </Button>
      </div>

      {yolo.camera !== 'OK' && yolo.camera !== 'STARTING' && (
        <div className={styles.cameraNotice} role="alert">
          카메라가 꺼져 있어요. 응시 중에는 카메라를 켜 두어야 해요.
          <Button onClick={() => void yolo.startCamera()}>카메라 다시 켜기</Button>
        </div>
      )}
      {failedSaves.length > 0 && (
        <p className={styles.errorText} role="alert">
          {failedSaves
            .map((qid) => questions.find((q) => q.question_id === qid)?.question_no)
            .filter(Boolean)
            .join(', ')}
          번 답안을 저장하지 못했어요. 해당 문항에서 답을 다시 골라 주세요.
        </p>
      )}

      {confirming && (
        <div className={styles.confirm} role="alertdialog" aria-label="제출 확인">
          <p>
            {unanswered > 0 ? `아직 답하지 않은 문항이 ${unanswered}개 있어요. ` : ''}제출하면 답을 바꿀 수 없어요.
            제출할까요?
          </p>
          {submitError !== null && <p className={styles.errorText}>{errorMessage(submitError)}</p>}
          <div className={styles.actions}>
            <Button onClick={() => setConfirming(false)} disabled={submitting}>
              계속 풀기
            </Button>
            <Button variant="primary" onClick={() => void submit()} disabled={submitting}>
              {submitting ? '채점하는 중' : '제출'}
            </Button>
          </div>
        </div>
      )}

      <div className={styles.examBody}>
        <nav className={styles.questionNav} aria-label="문항 이동">
          {questions.map((q, index) => {
            const answered = (answers.get(q.question_id)?.length ?? 0) > 0
            return (
              <button
                key={q.question_id}
                type="button"
                className={`${styles.navItem} ${answered ? styles.navAnswered : ''} ${
                  index === current ? styles.navCurrent : ''
                }`}
                aria-current={index === current ? 'step' : undefined}
                aria-label={`${q.question_no}번${answered ? ' 답함' : ''}`}
                onClick={() => setCurrent(index)}
              >
                {q.question_no}
              </button>
            )
          })}
        </nav>

        <section className={styles.questionPanel} aria-label={`${question.question_no}번 문항`}>
          <header className={styles.questionHeader}>
            <h2>문항 {question.question_no}</h2>
            <span className={styles.muted}>
              {question.select_count > 1 ? `${question.select_count}개 선택` : '1개 선택'}
              {saveState === 'saving' && ' · 저장 중'}
              {saveState === 'saved' && ' · 저장됨'}
              {saveState === 'error' && ' · 저장 실패'}
            </span>
          </header>
          <p className={styles.stem}>{question.stem}</p>
          <fieldset className={styles.options}>
            <legend className={styles.srOnly}>선택지</legend>
            {question.options.map((option) => {
              const checked = selected.includes(option.option_id)
              const full = question.select_count > 1 && !checked && selected.length >= question.select_count
              return (
                <label key={option.option_id} className={`${styles.option} ${checked ? styles.optionChecked : ''}`}>
                  <input
                    type={question.select_count > 1 ? 'checkbox' : 'radio'}
                    name={`q-${question.question_id}`}
                    checked={checked}
                    disabled={full || submitting}
                    onChange={() => choose(question, option.option_id)}
                  />
                  <span className={styles.optionLabel}>{option.label}</span>
                  <span>{option.body}</span>
                </label>
              )
            })}
          </fieldset>
          <div className={styles.actions}>
            <Button onClick={() => setCurrent((i) => i - 1)} disabled={current === 0}>
              이전 문항
            </Button>
            <Button onClick={() => setCurrent((i) => i + 1)} disabled={current === questions.length - 1}>
              다음 문항
            </Button>
          </div>
        </section>
      </div>
    </StudyLayout>
  )
}
