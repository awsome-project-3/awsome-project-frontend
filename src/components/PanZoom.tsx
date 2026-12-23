import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import styles from './PanZoom.module.css'

const MAX_ZOOM = 3
const ZOOM_STEP = 1.25

interface PanZoomProps {
  /** 내용의 원래 크기(px) */
  width: number
  height: number
  label: string
  children: ReactNode
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** 내용 전체를 영역에 맞춰 보여 주고, 확대한 뒤에는 끌어서 이동. 스크롤바 없음 */
export function PanZoom({ width, height, label, children }: PanZoomProps) {
  const frameRef = useRef<HTMLDivElement>(null)
  const dragRef = useRef<{ x: number; y: number } | null>(null)
  const [frame, setFrame] = useState({ width, height })
  const [view, setView] = useState({ zoom: 1, x: 0, y: 0 })
  const [fullscreen, setFullscreen] = useState(false)

  useEffect(() => {
    const element = frameRef.current
    if (!element) return
    const observer = new ResizeObserver(([entry]) => {
      setFrame({ width: entry.contentRect.width, height: entry.contentRect.height })
      setView({ zoom: 1, x: 0, y: 0 })
    })
    const handleFullscreen = () => setFullscreen(document.fullscreenElement === element)
    observer.observe(element)
    document.addEventListener('fullscreenchange', handleFullscreen)
    return () => {
      observer.disconnect()
      document.removeEventListener('fullscreenchange', handleFullscreen)
    }
  }, [])

  const fit = fullscreen ? Math.min(frame.width / width, frame.height / height) : frame.width / width
  const scale = fit * view.zoom
  // 화면보다 큰 만큼만 이동. 작으면 가운데 배치
  const place = (offset: number, area: number, size: number) =>
    size <= area ? (area - size) / 2 : clamp(offset, area - size, 0)
  const x = place(view.x, frame.width, width * scale)
  const y = place(view.y, frame.height, height * scale)

  function zoomBy(factor: number) {
    const zoom = clamp(view.zoom * factor, 1, MAX_ZOOM)
    const ratio = zoom / view.zoom
    const centerX = frame.width / 2
    const centerY = frame.height / 2
    setView({ zoom, x: centerX - (centerX - x) * ratio, y: centerY - (centerY - y) * ratio })
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (view.zoom === 1) return
    dragRef.current = { x: event.clientX - x, y: event.clientY - y }
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = dragRef.current
    if (start) setView({ zoom: view.zoom, x: event.clientX - start.x, y: event.clientY - start.y })
  }

  const endDrag = () => {
    dragRef.current = null
  }

  function toggleFullscreen() {
    if (fullscreen) void document.exitFullscreen()
    else void frameRef.current?.requestFullscreen()
  }

  return (
    <div
      ref={frameRef}
      className={styles.frame}
      style={{ aspectRatio: `${width} / ${height}` }}
      role="group"
      aria-label={label}
    >
      <div
        className={styles.area}
        data-zoomed={view.zoom > 1}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div className={styles.content} style={{ width, height, transform: `translate(${x}px, ${y}px) scale(${scale})` }}>
          {children}
        </div>
      </div>
      <div className={styles.controls}>
        <button type="button" aria-label="축소" title="축소" disabled={view.zoom <= 1} onClick={() => zoomBy(1 / ZOOM_STEP)}>
          −
        </button>
        <button type="button" title="전체 보기" onClick={() => setView({ zoom: 1, x: 0, y: 0 })}>
          {Math.round(view.zoom * 100)}%
        </button>
        <button type="button" aria-label="확대" title="확대" disabled={view.zoom >= MAX_ZOOM} onClick={() => zoomBy(ZOOM_STEP)}>
          +
        </button>
        <button type="button" onClick={toggleFullscreen}>
          {fullscreen ? '닫기' : '전체 화면'}
        </button>
      </div>
    </div>
  )
}
