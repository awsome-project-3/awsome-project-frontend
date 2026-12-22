import { useEffect, useId, useState } from 'react'
import styles from './MarkdownContent.module.css'

interface MermaidDiagramProps {
  code: string
  /** 그림 내용을 설명하는 대체 텍스트 */
  alt: string
}

type RenderState = { code: string; svg: string | null; failed: boolean }

export function MermaidDiagram({ code, alt }: MermaidDiagramProps) {
  const id = `mermaid-${useId().replace(/[^a-zA-Z0-9-]/g, '')}`
  const [state, setState] = useState<RenderState | null>(null)

  useEffect(() => {
    let cancelled = false
    // mermaid는 용량이 커서 그림이 있는 쪽을 열 때만 불러옴
    import('mermaid')
      .then(({ default: mermaid }) => mermaid.render(id, code))
      .then(({ svg }) => {
        if (!cancelled) setState({ code, svg, failed: false })
      })
      .catch(() => {
        if (!cancelled) setState({ code, svg: null, failed: true })
      })
    return () => {
      cancelled = true
    }
  }, [id, code])

  const current = state?.code === code ? state : null

  if (current?.failed) {
    return (
      <div className={`${styles.diagram} ${styles.diagramPending}`} role="img" aria-label={alt}>
        다이어그램을 표시하지 못했어요. {alt}
      </div>
    )
  }
  if (!current?.svg) {
    return <div className={`${styles.diagram} ${styles.diagramPending}`}>다이어그램을 불러오고 있어요</div>
  }
  return (
    <div
      className={styles.diagram}
      role="img"
      aria-label={alt}
      // 백엔드 저장소의 학습 본문에서 만든 SVG
      dangerouslySetInnerHTML={{ __html: current.svg }}
    />
  )
}
