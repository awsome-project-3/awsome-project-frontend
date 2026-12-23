import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import styles from './harnessRules.module.css'

interface RulePanelProps {
  title: string
  onClose: () => void
  /** 내용이 긴 화면에서 넓게 표시 */
  wide?: boolean
  children: ReactNode
}

/** 화면 오른쪽에 열리는 패널. Esc 키로 닫기와 포커스 이동은 dialog가 처리 */
export function RulePanel({ title, onClose, wide = false, children }: RulePanelProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className={wide ? `${styles.panel} ${styles.wide}` : styles.panel}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <header className={styles.panelHeader}>
        <h2>{title}</h2>
        <button type="button" className={styles.close} aria-label="닫기" onClick={onClose}>
          ×
        </button>
      </header>
      {children}
    </dialog>
  )
}
