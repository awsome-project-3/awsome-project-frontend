import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router'
import { ApiError, errorMessage } from '../../api/client'
import { useApiQuery } from '../../api/useApiQuery'
import { Button } from '../../components/Button'
import { useCurrentUser } from '../auth/useCurrentUser'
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
  const nextSection =
    course && section?.next_section_id
      ? allSections(course).find((s) => s.id === section.next_section_id)
      : undefined
  const courseDone = course ? allSections(course).every((s) => progress.completed.has(s.id)) : false
  const accessible = course
    ? accessibleSectionIds(course, progress.loaded ? progress.completed : null)
    : new Set<number>()
  const resume = course && progress.loaded ? currentSection(course, progress.completed) : null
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
      navigate(section.next_section_id ? sectionPath(section.course_id, section.next_section_id) : '/study')
    } catch (error) {
      setCompleteError(errorMessage(error))
    } finally {
      setCompleting(false)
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
              <SectionViewer key={section.id} section={section} chapter={chapter} />
              <div className={styles.actions}>
                <Button variant="primary" onClick={completeSection} disabled={completing}>
                  {nextSection
                    ? `섹션 완료 → ${nextSection.task}`
                    : section.next_section_id
                      ? '섹션 완료 →'
                      : '강의 완료'}
                </Button>
                {/* 백엔드 출제 API가 생기면 연결 */}
                <Button className={styles.aiButton} disabled title="AI 문제 출제는 준비 중이에요">
                  AI가 단원 문제 출제
                </Button>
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
