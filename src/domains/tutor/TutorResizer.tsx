import { useEffect, useState, type KeyboardEvent, type PointerEvent } from 'react'
import styles from './tutor.module.css'

const STORAGE_KEY = 'awsome.tutor.width'
const MIN = 340
const MAX = 560
const KEY_STEP = 20

const clamp = (width: number) => Math.round(Math.min(MAX, Math.max(MIN, width)))

/** 튜터 패널의 가로 크기 조절. 학습 진행 화면의 열 너비(--tutor-width)를 변경 */
export function TutorResizer() {
  const [width, setWidth] = useState(() => clamp(Number(localStorage.getItem(STORAGE_KEY))))
  const [drag, setDrag] = useState<{ x: number; width: number } | null>(null)

  useEffect(() => {
    document.documentElement.style.setProperty('--tutor-width', `${width}px`)
    localStorage.setItem(STORAGE_KEY, String(width))
  }, [width])

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    // 끄는 동안 마우스가 경계선을 벗어나도 계속 조절
    event.currentTarget.setPointerCapture(event.pointerId)
    setDrag({ x: event.clientX, width })
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'ArrowLeft') setWidth(clamp(width + KEY_STEP))
    else if (event.key === 'ArrowRight') setWidth(clamp(width - KEY_STEP))
    else return
    event.preventDefault()
  }

  return (
    <div
      className={styles.resizer}
      role="separator"
      aria-orientation="vertical"
      aria-label="AI 튜터 가로 크기"
      aria-valuemin={MIN}
      aria-valuemax={MAX}
      aria-valuenow={width}
      tabIndex={0}
      title="끌어서 크기 조절"
      onPointerDown={startDrag}
      onPointerMove={(event) => drag && setWidth(clamp(drag.width + drag.x - event.clientX))}
      onLostPointerCapture={() => setDrag(null)}
      onKeyDown={handleKeyDown}
    />
  )
}
