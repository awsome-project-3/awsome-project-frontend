import { useRef, useState } from 'react'
import { MarkdownContent } from '../../../components/MarkdownContent'
import { SegmentedControl } from '../../../components/SegmentedControl'
import styles from '../study.module.css'
import type { Chapter, SectionContent } from '../types'

type Tab = 'content' | 'references'

const TABS: { value: Tab; label: string }[] = [
  { value: 'content', label: '본문' },
  { value: 'references', label: '참고 문서' },
]

interface SectionViewerProps {
  section: SectionContent
  /** 목차의 현재 단원. 섹션 순서 표시에 사용 */
  chapter: Chapter | undefined
}

export function SectionViewer({ section, chapter }: SectionViewerProps) {
  const [tab, setTab] = useState<Tab>('content')
  const [pageIndex, setPageIndex] = useState(0)
  const cardRef = useRef<HTMLElement>(null)

  const pageCount = section.pages.length
  const page = section.pages[pageIndex]
  const sectionOrder = chapter ? chapter.sections.findIndex((s) => s.id === section.id) + 1 : 0

  function goToPage(index: number) {
    setPageIndex(index)
    cardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const meta = [
    chapter && sectionOrder > 0 ? `섹션 ${section.task} / ${chapter.sections.length}` : `섹션 ${section.task}`,
    `본문 ${pageCount}쪽`,
    `공식 문서 ${section.references.length}개`,
    `약 ${section.estimated_minutes}분`,
  ]

  return (
    <div>
      <h1 className={styles.chapterTitle}>
        {section.chapter_no}. {section.chapter_title}
      </h1>
      <p className={styles.sectionMeta}>{meta.join(' · ')}</p>

      <div className={styles.sectionTabs}>
        <SegmentedControl label="본문 보기 방식" options={TABS} value={tab} onChange={setTab} />
      </div>

      <article className={styles.sectionCard} ref={cardRef}>
        {tab === 'content' && (
          <>
            <h2 className={styles.sectionTitle}>
              {section.task} {section.title}
              {section.subtitle && <span className={styles.sectionSubtitle}> — {section.subtitle}</span>}
            </h2>
            {pageIndex === 0 && (
              <>
                {section.intro && <MarkdownContent markdown={section.intro} />}
                {section.objectives.length > 0 && (
                  <div className={styles.objectives}>
                    <strong>학습 목표</strong>
                    <ul>
                      {section.objectives.map((objective) => (
                        <li key={objective}>{objective}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
            {page && (
              <section className={styles.page} aria-label={page.title}>
                <h3>{page.title}</h3>
                <MarkdownContent markdown={page.markdown} figures={page.figures} />
              </section>
            )}
            {pageCount > 0 && (
              <div className={styles.pager}>
                <button
                  type="button"
                  className={styles.pagerButton}
                  disabled={pageIndex === 0}
                  onClick={() => goToPage(pageIndex - 1)}
                >
                  ‹ 이전 쪽
                </button>
                <span>
                  {pageIndex + 1} / {pageCount}쪽
                </span>
                <button
                  type="button"
                  className={styles.pagerButton}
                  disabled={pageIndex >= pageCount - 1}
                  onClick={() => goToPage(pageIndex + 1)}
                >
                  다음 쪽 ›
                </button>
              </div>
            )}
          </>
        )}

        {tab === 'references' && (
          <>
            <h2 className={styles.sectionTitle}>참고 문서</h2>
            {section.references.length === 0 ? (
              <p className={styles.muted}>등록된 참고 문서가 없어요.</p>
            ) : (
              <ul className={styles.referenceList}>
                {section.references.map((url) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noreferrer">
                      {url}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </>
        )}
      </article>
    </div>
  )
}
