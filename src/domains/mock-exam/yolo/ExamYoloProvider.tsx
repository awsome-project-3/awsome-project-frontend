import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Outlet } from 'react-router'
import type { CameraStatus, ReportedHealth, SeatState } from '../types'
import { MODEL_VERSION, SeatDetector } from './seatDetector'
import { ExamYoloContext, type CameraState, type ExamYolo, type ExamYoloState } from './yoloContext'

/** 추론 간격. 5 FPS면 자리 확인에 충분하고 시험 화면 CPU 부담이 작음 */
const INFERENCE_INTERVAL_MS = 200
/** 같은 판정이 이만큼 이어져야 상태를 바꿈. 한두 프레임 흔들림으로 이벤트가 쏟아지지 않게 함 */
const STABLE_FRAMES = 3
/** 추론이 연속으로 이만큼 실패하면 장치 이상으로 봄 */
const MAX_INFERENCE_FAILURES = 3
const FPS_WINDOW = 10

const INITIAL: ExamYoloState = {
  camera: 'IDLE',
  model: 'idle',
  seatState: 'UNKNOWN',
  health: 'OK',
  personScore: null,
  fps: null,
  lastInferenceAt: null,
  stream: null,
}

function cameraError(error: unknown): CameraStatus {
  if (error instanceof DOMException && (error.name === 'NotAllowedError' || error.name === 'SecurityError')) {
    return 'PERMISSION_DENIED'
  }
  if (error instanceof DOMException && error.name === 'NotFoundError') return 'OFF'
  return 'ERROR'
}

function reportedHealth(camera: CameraState, failures: number): ReportedHealth {
  if (camera !== 'OK') return 'CAMERA_ERROR'
  return failures >= MAX_INFERENCE_FAILURES ? 'INFERENCE_ERROR' : 'OK'
}

/**
 * 시험 시작 화면과 응시 화면을 감싸는 라우트 요소. 두 화면 사이를 이동해도 카메라와 모델을 유지하고,
 * 이 범위를 벗어나면(결과 화면 등) 카메라를 끔
 */
export function ExamYoloProvider({ children }: { children?: ReactNode }) {
  const [state, setState] = useState<ExamYoloState>(INITIAL)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const detectorRef = useRef<SeatDetector | null>(null)
  const loopRef = useRef<{ stop: boolean } | null>(null)
  const stateRef = useRef(state)
  useEffect(() => {
    stateRef.current = state
  }, [state])

  const runLoop = useCallback(() => {
    const control = { stop: false }
    loopRef.current = control
    let stableSeat: SeatState = 'UNKNOWN'
    let candidate: SeatState = 'UNKNOWN'
    let candidateCount = 0
    let failures = 0
    const finished: number[] = []

    const tick = async () => {
      if (control.stop) return
      const started = performance.now()
      const video = videoRef.current
      const detector = detectorRef.current
      if (video && detector && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        try {
          const { personScore, present } = await detector.detect(video)
          failures = 0
          const raw: SeatState = present ? 'SEATED' : 'AWAY'
          candidateCount = raw === candidate ? candidateCount + 1 : 1
          candidate = raw
          if (candidateCount >= STABLE_FRAMES || stableSeat === 'UNKNOWN') stableSeat = candidate
          finished.push(performance.now())
          if (finished.length > FPS_WINDOW) finished.shift()
          const fps =
            finished.length > 1 ? ((finished.length - 1) * 1000) / (finished[finished.length - 1] - finished[0]) : null
          if (!control.stop) {
            setState((prev) => ({
              ...prev,
              seatState: prev.camera === 'OK' ? stableSeat : 'UNKNOWN',
              health: reportedHealth(prev.camera, failures),
              personScore,
              fps,
              lastInferenceAt: new Date(),
            }))
          }
        } catch {
          failures += 1
          if (!control.stop) {
            setState((prev) => {
              const health = reportedHealth(prev.camera, failures)
              return { ...prev, health, seatState: health === 'OK' ? prev.seatState : 'UNKNOWN' }
            })
          }
        }
      }
      const wait = Math.max(0, INFERENCE_INTERVAL_MS - (performance.now() - started))
      window.setTimeout(() => void tick(), wait)
    }
    void tick()
  }, [])

  const startCamera = useCallback(async () => {
    const current = stateRef.current
    if (current.camera === 'OK' || current.camera === 'STARTING') return
    setState((prev) => ({ ...prev, camera: 'STARTING' }))

    if (!detectorRef.current) {
      setState((prev) => ({ ...prev, model: 'loading' }))
      try {
        detectorRef.current = await SeatDetector.load()
        setState((prev) => ({ ...prev, model: 'ready' }))
      } catch {
        setState((prev) => ({ ...prev, model: 'error', health: 'INFERENCE_ERROR', camera: 'IDLE' }))
        return
      }
    }

    let stream: MediaStream
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
        audio: false,
      })
    } catch (error) {
      setState((prev) => ({ ...prev, camera: cameraError(error), seatState: 'UNKNOWN', health: 'CAMERA_ERROR' }))
      return
    }

    const video = document.createElement('video')
    video.muted = true
    video.playsInline = true
    video.srcObject = stream
    await video.play().catch(() => undefined)
    videoRef.current = video

    for (const track of stream.getVideoTracks()) {
      // 카메라를 뽑거나 다른 앱이 가져가면 장치 이상으로 표시
      track.addEventListener('ended', () =>
        setState((prev) => ({ ...prev, camera: 'ERROR', seatState: 'UNKNOWN', health: 'CAMERA_ERROR' })),
      )
    }
    setState((prev) => ({ ...prev, camera: 'OK', health: 'OK', stream }))
    if (!loopRef.current) runLoop()
  }, [runLoop])

  useEffect(
    () => () => {
      if (loopRef.current) loopRef.current.stop = true
      const stream = videoRef.current?.srcObject
      if (stream instanceof MediaStream) for (const track of stream.getTracks()) track.stop()
      void detectorRef.current?.release()
    },
    [],
  )

  const cameraCheck = useCallback(() => {
    const s = stateRef.current
    const camera: CameraStatus = s.camera === 'IDLE' || s.camera === 'STARTING' ? 'OFF' : s.camera
    return {
      camera_status: s.health === 'OK' ? camera : 'ERROR',
      seat_state: s.seatState,
      model_version: MODEL_VERSION,
      checked_at: (s.lastInferenceAt ?? new Date()).toISOString(),
    }
  }, [])

  const value = useMemo<ExamYolo>(() => ({ ...state, startCamera, cameraCheck }), [state, startCamera, cameraCheck])

  return <ExamYoloContext.Provider value={value}>{children ?? <Outlet />}</ExamYoloContext.Provider>
}
