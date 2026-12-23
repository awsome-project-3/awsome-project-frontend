import type { StatusTone } from '../../../components/StatusBadge'
import type { CameraState } from './yoloContext'

const CAMERA_TEXT: Record<CameraState, string> = {
  IDLE: '카메라 꺼짐',
  STARTING: '카메라 켜는 중',
  OK: '카메라 켜짐',
  OFF: '카메라를 찾을 수 없음',
  PERMISSION_DENIED: '카메라 권한 거부됨',
  ERROR: '카메라 오류',
}

export function cameraText(camera: CameraState): string {
  return CAMERA_TEXT[camera]
}

export function seatBadge(seatState: string, health: string): { tone: StatusTone; label: string } {
  if (health !== 'OK') return { tone: 'neutral', label: health === 'CAMERA_ERROR' ? '카메라 이상' : '추론 오류' }
  if (seatState === 'SEATED') return { tone: 'success', label: '자리 확인됨' }
  if (seatState === 'AWAY') return { tone: 'error', label: '자리 비움' }
  return { tone: 'neutral', label: '확인 중' }
}
