import Markdown, { type Components } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import styles from './MarkdownContent.module.css'
import { MermaidDiagram } from './MermaidDiagram'

/** 본문 mermaid 블록에 붙는 그림 번호·캡션 */
export interface MarkdownFigure {
  no: string
  caption: string
  alt: string
}

interface MarkdownContentProps {
  markdown: string
  /** 본문 mermaid 블록 순서와 같은 그림 번호·캡션 */
  figures?: MarkdownFigure[]
}

type Segment = { kind: 'text'; value: string } | { kind: 'mermaid'; value: string; figureIndex: number }

const MERMAID_BLOCK = /```mermaid[^\n]*\n([\s\S]*?)```/g

function splitMermaid(markdown: string): Segment[] {
  const segments: Segment[] = []
  let cursor = 0
  let figureIndex = 0
  for (const match of markdown.matchAll(MERMAID_BLOCK)) {
    const start = match.index ?? 0
    if (start > cursor) segments.push({ kind: 'text', value: markdown.slice(cursor, start) })
    segments.push({ kind: 'mermaid', value: match[1].trim(), figureIndex: figureIndex++ })
    cursor = start + match[0].length
  }
  if (cursor < markdown.length) segments.push({ kind: 'text', value: markdown.slice(cursor) })
  return segments
}

const components: Components = {
  a: ({ href, children }) => {
    const external = href?.startsWith('http')
    return (
      <a href={href} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
        {children}
      </a>
    )
  },
  table: ({ children }) => (
    <div className={styles.tableWrap}>
      <table>{children}</table>
    </div>
  ),
}

export function MarkdownContent({ markdown, figures = [] }: MarkdownContentProps) {
  return (
    <div className={styles.markdown}>
      {splitMermaid(markdown).map((segment, index) => {
        if (segment.kind === 'text') {
          return (
            <Markdown key={index} remarkPlugins={[remarkGfm]} components={components}>
              {segment.value}
            </Markdown>
          )
        }
        const figure = figures[segment.figureIndex]
        return (
          <figure key={index} className={styles.figure}>
            {figure && (
              <figcaption>
                그림 {figure.no} {figure.caption}
              </figcaption>
            )}
            <MermaidDiagram code={segment.value} alt={figure?.alt ?? '다이어그램'} />
          </figure>
        )
      })}
    </div>
  )
}
