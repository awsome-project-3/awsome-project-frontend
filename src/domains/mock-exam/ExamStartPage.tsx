import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError, errorMessage } from '../../api/client'
import { useApiQuery } from '../../api/useApiQuery'
import { Button } from '../../components/Button'
import { StatusBadge } from '../../components/StatusBadge'
import { StudyLayout } from '../study/layout/StudyLayout'
import { fetchExams, startExamSession } from './api'
import styles from './mockExam.module.css'
import { CameraPreview } from './yolo/CameraPreview'
import { cameraText, seatBadge } from './yolo/labels'
import { MODEL_VERSION } from './yolo/seatDetector'
import { useExamYolo } from './yolo/yoloContext'

const MODEL_TEXT = {
  idle: '대기',
  loading: '내려받는 중',
  ready: '준비됨',
  error: '불러오지 못함',
} as const

/** 시험 시작 전 카메라 안내와 자리 확인. 카메라가 켜지고 자리가 확인되어야 시작 버튼이 열림 */
export function ExamStartPage() {
  const examId = Number(useParams().examId)
  const navigate = useNavigate()
  const yolo = useExamYolo()
  const exams = useApiQuery('exams', (signal) => fetchExams(signal))
  const exam = exams.data?.exams.find((e) => e.exam_id === examId)
  const [starting, setStarting] = useState(false)
  const [error, setError] = useState<ApiError | Error | null>(null)

  const ready = yolo.camera === 'OK' && yolo.health === 'OK' && yolo.seatState === 'SEATED'
  const badge = seatBadge(yolo.seatState, yolo.health)

  async function start() {
    setStarting(true)
    setError(null)
    try {
      const session = await startExamSession(examId, yolo.cameraCheck())
      navigate(`/exam-sessions/${session.session_id}`, { replace: true })
    } catch (e) {
      setError(e instanceof Error ? e : new Error(String(e)))
      setStarting(false)
    }
  }

  return (
    <StudyLayout activeMenu="mock-exam">
      <h1 className={styles.pageTitle}>{exam ? exam.title : '모의시험'} 시작 전 확인</h1>
      {exam && (
        <p className={styles.lead}>
          {exam.course_title} · {exam.question_count}문항 · {exam.time_limit_min}분
        </p>
      )}
      {exams.status === 'success' && !exam && (
        <p className={styles.errorText} role="alert">
          응시할 수 없는 시험이에요. <Link to="/exams">시험 목록</Link>에서 다시 골라 주세요.
        </p>
      )}

      <div className={styles.startGrid}>
        <section className={styles.panel} aria-label="카메라 안내">
          <h2 className={styles.panelTitle}>카메라 안내</h2>
          <ol className={styles.guide}>
            <li>응시 중에는 카메라로 자리에 앉아 있는지 확인해요. 카메라를 켜야 시험을 시작할 수 있어요.</li>
            <li>
              영상은 이 브라우저 안에서만 분석하고 <strong>서버로 보내거나 저장하지 않아요.</strong> 서버에는 자리
              확인 결과(착석·자리 비움)만 전송돼요.
            </li>
            <li>얼굴과 상체가 화면 안에 들어오도록 앉아 주세요. 너무 어두우면 조명을 켜 주세요.</li>
            <li>자리를 비우면 관리자 관제 화면에 표시돼요. 자동 감점은 없어요.</li>
            <li>브라우저가 카메라 권한을 물으면 허용을 눌러 주세요.</li>
          </ol>
          <dl className={styles.checkList}>
            <dt>카메라</dt>
            <dd>{cameraText(yolo.camera)}</dd>
            <dt>자리 확인 모델</dt>
            <dd>
              {MODEL_TEXT[yolo.model]} <span className={styles.muted}>({MODEL_VERSION})</span>
            </dd>
            <dt>자리 확인</dt>
            <dd>
              <StatusBadge tone={badge.tone} label={badge.label} />
              {yolo.personScore !== null && (
                <span className={styles.muted}> 신뢰도 {yolo.personScore.toFixed(2)}</span>
              )}
            </dd>
          </dl>
          {yolo.camera === 'PERMISSION_DENIED' && (
            <p className={styles.errorText} role="alert">
              카메라 권한이 거부되었어요. 주소창 왼쪽의 사이트 설정에서 카메라를 허용한 뒤 다시 시도해 주세요.
            </p>
          )}
          {yolo.model === 'error' && (
            <p className={styles.errorText} role="alert">
              자리 확인 모델을 불러오지 못했어요. 새로고침한 뒤 다시 시도해 주세요.
            </p>
          )}
          {error && (
            <p className={styles.errorText} role="alert">
              {errorMessage(error)}
              {error instanceof ApiError && error.code === 'EXAM_SESSION_IN_PROGRESS' && (
                <>
                  {' '}
                  <Link to="/exams">시험 목록에서 이어서 응시하기</Link>
                </>
              )}
            </p>
          )}
          <div className={styles.actions}>
            <Link className={styles.linkOutline} to="/exams">
              목록으로
            </Link>
            {yolo.camera !== 'OK' && (
              <Button
                onClick={() => void yolo.startCamera()}
                disabled={yolo.camera === 'STARTING' || yolo.model === 'loading'}
              >
                카메라 켜기
              </Button>
            )}
            <Button variant="primary" onClick={() => void start()} disabled={!ready || !exam || starting}>
              {starting ? '시작하는 중' : '시험 시작'}
            </Button>
          </div>
          {yolo.camera === 'OK' && !ready && (
            <p className={styles.muted}>자리가 확인되면 시험 시작 버튼이 열려요.</p>
          )}
        </section>

        <section className={styles.panel} aria-label="카메라 미리보기">
          <h2 className={styles.panelTitle}>내 카메라</h2>
          <CameraPreview />
        </section>
      </div>
    </StudyLayout>
  )
}
