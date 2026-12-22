import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

interface RulePanelProps {
  title: string
  onClose: () => void
  children: ReactNode
}

/** 화면 오른쪽에 열리는 패널. Esc 키로 닫기와 포커스 이동은 dialog가 처리 */
export default function RulePanel({ title, onClose, children }: RulePanelProps) {
  const dialog = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = dialog.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={dialog}
      className="rule-panel"
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault()
        onClose()
      }}
    >
      <header>
        <h2>{title}</h2>
        <button type="button" className="rule-close" aria-label="닫기" onClick={onClose}>
          ×
        </button>
      </header>
      {children}
    </dialog>
  )
}
