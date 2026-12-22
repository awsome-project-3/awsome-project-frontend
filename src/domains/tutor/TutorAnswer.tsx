import type { ReactNode } from 'react'
import Markdown from 'react-markdown'
import remarkCjkFriendly from 'remark-cjk-friendly'
import remarkGfm from 'remark-gfm'

// remarkCjkFriendly: `**가용 영역(AZ)**으로`처럼 한글 조사가 붙은 굵은 글씨 처리
const REMARK_PLUGINS = [remarkGfm, remarkCjkFriendly]

// 백엔드가 답변 끝에 붙이는 근거 목록의 제목
const SOURCES_HEADING = '\n\n**참고 자료**\n'

export default function TutorAnswer({ content }: { content: string }) {
  const at = content.lastIndexOf(SOURCES_HEADING)
  const answer = at < 0 ? content : content.slice(0, at)
  const sources = at < 0 ? '' : content.slice(at + SOURCES_HEADING.length)

  return (
    <div className="tutor-answer">
      <Markdown remarkPlugins={REMARK_PLUGINS} components={{ a: ExternalLink }}>
        {answer}
      </Markdown>
      {sources && (
        <div className="tutor-sources">
          <p>근거</p>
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
