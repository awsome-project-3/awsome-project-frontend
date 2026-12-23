import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams, useSearchParams } from 'react-router'
import { ApiError, errorMessage } from '../../api/client'
import { useApiQuery } from '../../api/useApiQuery'
import { Button } from '../../components/Button'
import { useCurrentUser } from '../auth/useCurrentUser'
import { startPracticeSet } from '../practice/api'
import { TutorPanel } from '../tutor/TutorPanel'
import { fetchCourseChapters, fetchSectionContent } from './api'
import { ChapterNav } from './components/ChapterNav'
import { SectionViewer } from './components/SectionViewer'
import { accessibleSectionIds, allSections, currentSection, sectionPath } from './courseProgress'
import { StudyLayout } from './layout/StudyLayout'
import styles from './study.module.css'
import { useStudyProgress } from './useStudyProgress'

function toId(value: string | undefined): number | null {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}

export function StudySessionPage() {
  const params = useParams()
  const courseId = toId(params.courseId)
  const sectionId = toId(params.sectionId)
  const user = useCurrentUser()
  const navigate = useNavigate()

  const courseQuery = useApiQuery(courseId ? `course:${courseId}` : null, (signal) =>
    fetchCourseChapters(courseId!, signal),
  )
  const sectionQuery = useApiQuery(sectionId ? `section:${sectionId}` : null, (signal) =>
    fetchSectionContent(sectionId!, signal),
  )
  const progress = useStudyProgress(user.id, courseId ?? 0)
  const { markVisited } = progress
  const [completing, setCompleting] = useState(false)
  const [completeError, setCompleteError] = useState<string | null>(null)
  const [startingPractice, setStartingPractice] = useState(false)
  const [practiceError, setPracticeError] = useState<string | null>(null)
  // 단원 완료 화면은 주소(?done=chapter)로 유지. 새로고침해도 남고, 뒤로 가기로 본문에 돌아감
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    if (sectionQuery.status === 'success') markVisited(sectionQuery.data.id)
  }, [sectionQuery, markVisited])

  if (!courseId || !sectionId) return <Navigate to="/study" replace />

  const course = courseQuery.data
  const section = sectionQuery.data

  // 주소의 강의와 섹션 소속이 다르면 섹션의 실제 강의 주소로 이동
  if (section && section.course_id !== courseId) {
    return <Navigate to={sectionPath(section.course_id, section.id)} replace />
  }

  const chapter = course?.chapters.find((c) => c.id === section?.chapter_id)
  const courseDone = course ? allSections(course).every((s) => progress.completed.has(s.id)) : false
  const accessible = course
    ? accessibleSectionIds(course, progress.loaded ? progress.completed : null)
    : new Set<number>()
  const resume = course && progress.loaded ? currentSection(course, progress.completed) : null
  // 단원의 마지막 섹션이면 '섹션 완료', 아니면 '다음 섹션'
  const lastInChapter = !!section && chapter?.sections.at(-1)?.id === section.id
  // 주소에 표시가 있어도 단원을 실제로 마친 경우에만 보여줌
  const showChapterDone =
    searchParams.get('done') === 'chapter' &&
    lastInChapter &&
    progress.loaded &&
    !!chapter?.sections.every((s) => progress.completed.has(s.id))
  const locked =
    sectionQuery.status === 'error' &&
    sectionQuery.error instanceof ApiError &&
    sectionQuery.error.code === 'CONTENT_SECTION_LOCKED'

  // 서버에 완료가 기록된 뒤 이동. 다음 섹션은 완료 기록 후에야 열림
  async function completeSection() {
    if (!section || completing) return
    setCompleting(true)
    setCompleteError(null)
    try {
      await progress.markCompleted(section.id)
      // 단원 마지막 섹션: 이동하지 않고 단원 완료 화면(AI가 질문하기)을 보여줌
      if (lastInChapter) setSearchParams({ done: 'chapter' })
      else if (section.next_section_id) navigate(sectionPath(section.course_id, section.next_section_id))
    } catch (error) {
      setCompleteError(errorMessage(error))
    } finally {
      setCompleting(false)
    }
  }

  // 단원 문제 풀이를 시작(풀던 문제가 있으면 이어서)하고 AI가 질문하기 풀이 화면으로 이동.
  // 서버는 완료한 단원(chapter_progress COMPLETED)만 연다(403 PRACTICE_CHAPTER_NOT_COMPLETED)
  async function startPractice() {
    if (!chapter || startingPractice) return
    setStartingPractice(true)
    setPracticeError(null)
    try {
      const set = await startPracticeSet(chapter.id)
      navigate(`/practice/sets/${set.id}`)
    } catch (error) {
      setPracticeError(errorMessage(error))
      setStartingPractice(false)
    }
  }

  const crumbs = [
    course?.course_title ?? '학습하기',
    ...(section ? [`${section.chapter_no}. ${section.chapter_title}`, `${section.task} ${section.title}`] : []),
  ]

  return (
    <StudyLayout>
      <nav className={styles.breadcrumb} aria-label="현재 위치">
        <Link to="/study">학습하기</Link>
        {crumbs.map((crumb, index) => (
          <span key={index}>
            <span className={styles.breadcrumbSep} aria-hidden="true">
              ›
            </span>
            {crumb}
          </span>
        ))}
      </nav>

      <div className={styles.session}>
        {course && section ? (
          <ChapterNav
            course={course}
            currentChapterId={section.chapter_id}
            currentSectionId={section.id}
            completed={progress.completed}
            accessible={accessible}
          />
        ) : (
          <aside className={styles.chapterNav}>
            {courseQuery.status === 'error' ? (
              <p className={styles.errorText}>{courseQuery.error.message}</p>
            ) : (
              <p className={styles.muted}>목차를 불러오고 있어요</p>
            )}
          </aside>
        )}

        <div className={styles.sessionMain}>
          {sectionQuery.status === 'loading' && (
            <p className={styles.status} role="status">
              본문을 불러오고 있어요
            </p>
          )}
          {sectionQuery.status === 'error' && (
            <div className={styles.status}>
              <p className={styles.errorText}>{sectionQuery.error.message}</p>
              {sectionQuery.error instanceof ApiError && sectionQuery.error.code === 'CONTENT_NOT_READY' && (
                <p>목차에서 다른 섹션을 골라 주세요.</p>
              )}
              {locked && resume && (
                <p>
                  <Link to={sectionPath(courseId, resume.id)}>
                    {resume.task} {resume.title}부터 이어서 학습하기
                  </Link>
                </p>
              )}
              <Link to="/study">학습 목록으로</Link>
            </div>
          )}
          {section && (
            <>
              {showChapterDone ? (
                <div className={styles.chapterDone}>
                  <p className={styles.chapterDoneTitle}>
                    {section.chapter_no}단원 학습을 마쳤어요
                  </p>
                  <p className={styles.muted}>AI가 낸 단원 문제로 배운 내용을 확인해 보세요.</p>
                  <Button
                    className={styles.aiButton}
                    disabled={startingPractice}
                    onClick={() => void startPractice()}
                  >
                    {startingPractice ? '여는 중' : `AI가 ${section.chapter_no}단원 질문하기`}
                  </Button>
                  {practiceError && (
                    <span className={styles.errorText} role="alert">
                      {practiceError}
                    </span>
                  )}
                </div>
              ) : (
                <SectionViewer key={section.id} section={section} chapter={chapter} />
              )}
              <div className={styles.actions}>
                {showChapterDone ? (
                  section.next_section_id && (
                    <Button
                      variant="primary"
                      onClick={() => navigate(sectionPath(section.course_id, section.next_section_id!))}
                    >
                      다음 단원으로
                    </Button>
                  )
                ) : (
                  <Button variant="primary" onClick={completeSection} disabled={completing}>
                    {lastInChapter ? '섹션 완료' : '다음 섹션'}
                  </Button>
                )}
                <Button className={styles.examButton} disabled={!courseDone} onClick={() => navigate('/exams')}>
                  모의 시험 진행
                </Button>
                {!courseDone && <span className={styles.actionsHint}>모든 학습을 완료하면 열려요</span>}
                {completeError && <span className={styles.errorText}>{completeError}</span>}
                <Link to="/study" className={styles.linkOutline}>
                  학습 목록 가기
                </Link>
              </div>
            </>
          )}
        </div>

        {section ? (
          <TutorPanel key={section.course_id} userId={user.id} section={section} />
        ) : (
          <aside className={styles.tutorPlaceholder} />
        )}
      </div>
    </StudyLayout>
  )
}
