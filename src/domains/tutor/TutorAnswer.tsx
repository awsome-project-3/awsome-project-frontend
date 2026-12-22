import type { ReactNode } from 'react'
import Markdown from 'react-markdown'
import remarkCjkFriendly from 'remark-cjk-friendly'
import remarkGfm from 'remark-gfm'
import styles from './tutor.module.css'
import type { TutorMessage } from './types'

// remarkCjkFriendly: `**가용 영역(AZ)**으로`처럼 한글 조사가 붙은 굵은 글씨 처리
const REMARK_PLUGINS = [remarkGfm, remarkCjkFriendly]

// 백엔드가 답변 끝에 붙이는 근거 목록의 제목
const SOURCES_HEADING = '\n\n**참고 자료**\n'

const SOURCE_LABELS = { MATERIAL: '학습 자료에서 찾음', AWS_DOCS: 'AWS 공식 문서에서 찾음' }

interface TutorAnswerProps {
  content: string
  source?: TutorMessage['answer_source']
}

export function TutorAnswer({ content, source }: TutorAnswerProps) {
  const at = content.lastIndexOf(SOURCES_HEADING)
  const answer = at < 0 ? content : content.slice(0, at)
  const sources = at < 0 ? '' : content.slice(at + SOURCES_HEADING.length)

  return (
    <div className={styles.answer}>
      <Markdown remarkPlugins={REMARK_PLUGINS} components={{ a: ExternalLink }}>
        {answer}
      </Markdown>
      {sources && (
        <div className={styles.sources}>
          <p>근거{source && ` · ${SOURCE_LABELS[source]}`}</p>
          <Markdown components={{ a: ExternalLink }}>{sources}</Markdown>
        </div>
      )}
    </div>
  )
}

function ExternalLink({ href, children }: { href?: string; children?: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer">
      {children}
    </a>
  )
}
