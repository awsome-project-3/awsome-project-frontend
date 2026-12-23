import { MarkdownContent } from '../../components/MarkdownContent'
import styles from './tutor.module.css'
import type { TutorMessage } from './types'

// 백엔드가 답변 끝에 붙이는 근거 목록의 제목
const SOURCES_HEADING = '\n\n**참고 자료**\n'

const SOURCE_LABELS = { MATERIAL: '학습 자료에서 찾음', AWS_DOCS: 'AWS 공식 문서에서 찾음' }

interface TutorAnswerProps {
  content: string
  source?: TutorMessage['answer_source']
}

/** 답변 본문과 근거 목록을 나누어 표시 */
export function TutorAnswer({ content, source }: TutorAnswerProps) {
  const at = content.lastIndexOf(SOURCES_HEADING)
  if (at < 0) return <MarkdownContent markdown={content} />

  return (
    <>
      <MarkdownContent markdown={content.slice(0, at)} />
      <section className={styles.sources}>
        근거{source && ` · ${SOURCE_LABELS[source]}`}
        <MarkdownContent markdown={content.slice(at + SOURCES_HEADING.length)} />
      </section>
    </>
  )
}
