import { createContext, useContext } from 'react'
import type { CameraCheck, CameraStatus, ReportedHealth, SeatState } from '../types'

export type CameraState = 'IDLE' | 'STARTING' | CameraStatus
export type ModelState = 'idle' | 'loading' | 'ready' | 'error'

export interface ExamYoloState {
  camera: CameraState
  model: ModelState
  /** 연속 프레임으로 안정된 자리 확인 결과. 추론 전이나 장치 이상이면 UNKNOWN */
  seatState: SeatState
  health: ReportedHealth
  personScore: number | null
  fps: number | null
  lastInferenceAt: Date | null
  stream: MediaStream | null
}

export interface ExamYolo extends ExamYoloState {
  startCamera: () => Promise<void>
  /** 응시 시작 요청 본문의 camera_check */
  cameraCheck: () => CameraCheck
}

export const ExamYoloContext = createContext<ExamYolo | null>(null)

export function useExamYolo(): ExamYolo {
  const yolo = useContext(ExamYoloContext)
  if (!yolo) throw new Error('ExamYoloProvider 안에서만 사용할 수 있습니다.')
  return yolo
}
