import { useEffect, useRef, useState } from 'react'
import { ApiError } from '../../../api/client'
import { sendHeartbeat, sendStateEvent } from '../api'
import { MODEL_VERSION } from './seatDetector'
import { useExamYolo } from './yoloContext'

/** 서버 판정 기준(30초 수신 없음 = 연결 끊김)보다 충분히 짧게 보냄 */
const HEARTBEAT_INTERVAL_MS = 10_000
/** 첫 추론을 기다리는 최대 시간. 서버 추론 장애 기준(15초)과 같게 둬서, 이보다 늦으면 그대로 보고되게 함 */
const FIRST_INFERENCE_WAIT_MS = 15_000

function isSessionGone(error: unknown): boolean {
  return error instanceof ApiError && (error.status === 404 || error.code === 'EXAM_SESSION_CLOSED')
}

/**
 * 응시 중 비전 상태를 서버로 보냄. 영상은 보내지 않음(exam/decisions.md 2.0절)
 * - Heartbeat: 10초마다 자리·장치 상태, 모델 버전, FPS, 마지막 추론 시각
 * - 상태 이벤트: 자리·장치 상태가 바뀌는 즉시. 자리 비움 지속 시간은 이 시각부터 셈
 * 세션이 끝났다는 응답(404, 409 EXAM_SESSION_CLOSED)을 받으면 멈추고 onSessionClosed 호출
 * 첫 추론이 끝나기 전에는 보내지 않음. 카메라·모델 준비 중인 몇 초가 관제에 추론 장애로 남지 않게 함.
 * 장치 오류를 보고하거나 첫 추론이 FIRST_INFERENCE_WAIT_MS 넘게 늦으면 기다리지 않고 보냄
 */
export function useYoloReporter(sessionId: string | null, onSessionClosed: () => void) {
  const yolo = useExamYolo()
  const latest = useRef(yolo)
  const closedRef = useRef(onSessionClosed)
  const stopped = useRef(false)
  const beatRef = useRef<(() => void) | null>(null)
  const [waitOver, setWaitOver] = useState(false)
  const ready = waitOver || yolo.lastInferenceAt !== null || yolo.health !== 'OK'
  const readyRef = useRef(ready)

  useEffect(() => {
    latest.current = yolo
    closedRef.current = onSessionClosed
    readyRef.current = ready
  })

  useEffect(() => {
    if (!sessionId) return
    const timer = window.setTimeout(() => setWaitOver(true), FIRST_INFERENCE_WAIT_MS)
    return () => window.clearTimeout(timer)
  }, [sessionId])

  useEffect(() => {
    if (!sessionId) return
    stopped.current = false

    const beat = () => {
      if (stopped.current || !readyRef.current) return
      const v = latest.current
      sendHeartbeat(sessionId, {
        seat_state: v.seatState,
        health: v.health,
        model_version: MODEL_VERSION,
        fps: v.fps === null ? null : Math.round(v.fps * 100) / 100,
        confidence: v.personScore === null ? null : Math.round(v.personScore * 10_000) / 10_000,
        last_inference_at: v.lastInferenceAt?.toISOString() ?? null,
        sent_at: new Date().toISOString(),
      }).catch((error: unknown) => {
        if (isSessionGone(error)) {
          stopped.current = true
          closedRef.current()
        }
      })
    }
    beatRef.current = beat
    const timer = window.setInterval(beat, HEARTBEAT_INTERVAL_MS)
    return () => {
      stopped.current = true
      beatRef.current = null
      window.clearInterval(timer)
    }
  }, [sessionId])

  // 준비되는 즉시 첫 Heartbeat. 다음 주기(최대 10초)까지 기다리지 않음
  useEffect(() => {
    if (ready) beatRef.current?.()
  }, [ready, sessionId])

  const { seatState, health } = yolo
  useEffect(() => {
    if (!sessionId || stopped.current || !ready) return
    const now = new Date().toISOString()
    sendStateEvent(sessionId, { seat_state: seatState, health, occurred_at: now, sent_at: now }).catch(
      (error: unknown) => {
        if (isSessionGone(error)) {
          stopped.current = true
          closedRef.current()
        }
      },
    )
  }, [sessionId, seatState, health, ready])
}
