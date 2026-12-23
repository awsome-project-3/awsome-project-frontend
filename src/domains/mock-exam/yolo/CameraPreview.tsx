import { useEffect, useRef } from 'react'
import { StatusBadge } from '../../../components/StatusBadge'
import styles from '../mockExam.module.css'
import { cameraText, seatBadge } from './labels'
import { useExamYolo } from './yoloContext'

/** 카메라 미리보기와 자리 확인 상태. compact는 응시 화면 상단의 작은 크기 */
export function CameraPreview({ compact = false }: { compact?: boolean }) {
  const { stream, camera, seatState, health } = useExamYolo()
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    video.srcObject = stream
    if (stream) void video.play().catch(() => undefined)
  }, [stream])

  const badge = seatBadge(seatState, health)
  return (
    <div className={compact ? styles.previewCompact : styles.preview}>
      <video ref={videoRef} className={styles.video} muted playsInline aria-label="내 카메라 미리보기" />
      {camera !== 'OK' && <span className={styles.videoOverlay}>{cameraText(camera)}</span>}
      <div className={styles.previewStatus}>
        <StatusBadge tone={badge.tone} label={badge.label} />
      </div>
    </div>
  )
}
