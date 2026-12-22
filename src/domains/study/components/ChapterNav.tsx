import { useState } from 'react'
import { Link } from 'react-router'
import { ProgressBar } from '../../../components/ProgressBar'
import { isChapterCompleted, sectionPath, summarizeProgress } from '../courseProgress'
import styles from '../study.module.css'
import type { CourseChapters } from '../types'

interface ChapterNavProps {
  course: CourseChapters
  currentChapterId: number
  currentSectionId: number
  completed: Set<number>
  /** 열 수 있는 섹션(완료한 섹션과 현재 섹션). 나머지는 잠금 */
  accessible: Set<number>
}

export function ChapterNav({ course, currentChapterId, currentSectionId, completed, accessible }: ChapterNavProps) {
  const [opened, setOpened] = useState<Set<number>>(() => new Set([currentChapterId]))
  const progress = summarizeProgress(course, completed)

  // 섹션 이동으로 단원이 바뀌면 새 단원을 펼침
  if (!opened.has(currentChapterId)) setOpened(new Set(opened).add(currentChapterId))

  function toggle(chapterId: number) {
    const next = new Set(opened)
    if (next.has(chapterId)) next.delete(chapterId)
    else next.add(chapterId)
    setOpened(next)
  }

  return (
    <aside className={styles.chapterNav}>
      <h2 className={styles.chapterNavTitle}>단원 목록</h2>
      <ol className={styles.chapterList}>
        {course.chapters.map((chapter) => {
          const done = isChapterCompleted(chapter, completed)
          const isCurrent = chapter.id === currentChapterId
          const isOpen = opened.has(chapter.id)
          return (
            <li key={chapter.id} className={isCurrent ? styles.chapterCurrent : undefined}>
              <button
                type="button"
                className={`${styles.chapterItem} ${done ? styles.done : ''}`}
                aria-expanded={isOpen}
                onClick={() => toggle(chapter.id)}
              >
                <span className={styles.chapterMark} aria-hidden="true">
                  {done ? '✓' : isCurrent ? '●' : '○'}
                </span>
                {chapter.chapter_no}. {chapter.title}
              </button>
              {isOpen && (
                <ol className={styles.sectionList}>
                  {chapter.sections.map((section) => {
                    const label = `${section.task} ${section.title}`
                    const className = [
                      styles.sectionItem,
                      section.id === currentSectionId && styles.active,
                      completed.has(section.id) && styles.done,
                    ]
                      .filter(Boolean)
                      .join(' ')
                    return (
                      <li key={section.id}>
                        {!section.has_content ? (
                          <span className={`${className} ${styles.disabled}`} title="본문을 준비하고 있어요">
                            {label}
                          </span>
                        ) : !accessible.has(section.id) ? (
                          <span
                            className={`${className} ${styles.disabled} ${styles.locked}`}
                            title="이전 섹션을 모두 완료하면 열려요"
                            aria-disabled="true"
                          >
                            <span aria-label="잠김">🔒 </span>
                            {label}
                          </span>
                        ) : (
                          <Link
                            to={sectionPath(course.course_id, section.id)}
                            className={className}
                            aria-current={section.id === currentSectionId ? 'page' : undefined}
                          >
                            {completed.has(section.id) && <span aria-label="완료">✓ </span>}
                            {label}
                          </Link>
                        )}
                      </li>
                    )
                  })}
                </ol>
              )}
            </li>
          )
        })}
      </ol>
      <div className={styles.chapterNavProgress}>
        <p>
          진도 {progress.completedChapters} / {progress.totalChapters} 단원 · 전체 {progress.completedSections}/
          {progress.totalSections} 섹션
        </p>
        <ProgressBar percent={progress.percent} label="강의 진도" />
      </div>
    </aside>
  )
}
