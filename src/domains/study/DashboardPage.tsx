import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { useApiQuery } from '../../api/useApiQuery'
import { Card } from '../../components/Card'
import { StatusBadge } from '../../components/StatusBadge'
import { useCurrentUser } from '../auth/useCurrentUser'
import { fetchExams } from '../mock-exam/api'
import { formatDateTime } from '../mock-exam/format'
import type { ExamListItem } from '../mock-exam/types'
import { fetchCourseChapters } from './api'
import { CourseCard } from './components/CourseCard'
import { allSections, summarizeProgress } from './courseProgress'
import styles from './dashboard.module.css'
import type { StudyMenuKey } from './layout/studyMenu'
import { StudyLayout } from './layout/StudyLayout'
import { StudyMenuIcon } from './layout/StudyMenuIcon'
import type { CourseChapters } from './types'
import { useMyEnrollments } from './useMyEnrollments'
import { useStudyProgress } from './useStudyProgress'

function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  if (hours === 0) return `${rest}분`
  return rest === 0 ? `${hours}시간` : `${hours}시간 ${rest}분`
}

/** 표시할 내용이 없거나 아직 구현하지 않은 카드 안내. action은 안내 아래 이동 링크 */
function EmptyState({ icon, children, action }: { icon: StudyMenuKey; children: ReactNode; action?: ReactNode }) {
  return (
    <div className={styles.empty}>
      <span className={styles.emptyIcon}>
        <StudyMenuIcon menu={icon} />
      </span>
      <p>{children}</p>
      {action}
    </div>
  )
}

function ChapterProgress({ course, completed }: { course: CourseChapters; completed: Set<number> }) {
  return (
    <ul className={styles.chapters}>
      {course.chapters.map((chapter) => {
        const total = chapter.sections.length
        const done = chapter.sections.filter((section) => completed.has(section.id)).length
        return (
          <li key={chapter.id}>
            <div className={styles.row}>
              <span className={styles.chapterTitle}>
                {chapter.chapter_no}. {chapter.title}
              </span>
              <strong>
                {done}/{total}
              </strong>
            </div>
            <div className={styles.track} aria-hidden="true">
              <div style={{ width: `${total ? (done / total) * 100 : 0}%` }} />
            </div>
          </li>
        )
      })}
    </ul>
  )
}

/** 모의시험 버튼. 진행 중이면 이어서 응시하기, 끝난 응시가 있으면 재응시하기, 없으면 응시하기. 수강 미완료면 없음 */
function ExamAction({ exam }: { exam: ExamListItem }) {
  if (exam.in_progress_session_id) {
    return (
      <Link className={styles.examButton} to={`/exam-sessions/${exam.in_progress_session_id}`}>
        이어서 응시하기
      </Link>
    )
  }
  // 서버도 수강 완료 전 응시 시작을 막음(403 EXAM_COURSE_NOT_COMPLETED)
  if (!exam.course_completed) return null
  return (
    <Link className={styles.examButton} to={`/exams/${exam.exam_id}/start`}>
      {exam.last_result ? '재응시하기' : '응시하기'}
    </Link>
  )
}

/** 끝난 응시가 있을 때 최근·최고 점수 */
function ExamScores({ exam }: { exam: ExamListItem }) {
  const last = exam.last_result
  if (!last) return null
  return (
    <div className={styles.examSummary}>
      <span className={styles.examTitle}>{exam.title}</span>
      <dl className={styles.facts}>
        <div>
          <dt>최근 점수</dt>
          <dd>
            {last.score}점{' '}
            <StatusBadge tone={last.passed ? 'success' : 'error'} label={last.passed ? '합격' : '불합격'} />
          </dd>
        </div>
        <div>
          <dt>최고 점수</dt>
          <dd>{exam.best_score ?? last.score}점</dd>
        </div>
        <div>
          <dt>최근 응시</dt>
          <dd>
            {formatDateTime(last.ended_at)}
            {last.status === 'TIMED_OUT' && ' · 시간 종료'}
          </dd>
        </div>
      </dl>
      <div className={styles.examActions}>
        <Link className={styles.emptyAction} to={`/exam-sessions/${last.session_id}/result`}>
          결과 보기 ›
        </Link>
        <ExamAction exam={exam} />
      </div>
    </div>
  )
}

/** 학습자 홈. 수강 중인 강의와 진도, 내 정보를 한 화면에 표시 */
export function DashboardPage() {
  const user = useCurrentUser()
  const enrollments = useMyEnrollments()
  // 진도와 내 정보는 가장 최근에 신청한 강의 기준
  const courseId = enrollments.data?.items[0]?.course_id ?? 0
  const query = useApiQuery(courseId ? `course:${courseId}` : null, (signal) => fetchCourseChapters(courseId, signal))
  const { loaded, error: progressError, completed } = useStudyProgress(user.id, courseId)

  const isNotEnrolled = enrollments.data?.items.length === 0
  // 모의시험은 강의를 모두 수강해야 응시 가능(서버도 403 EXAM_COURSE_NOT_COMPLETED로 막음)
  const examOpen = enrollments.data?.items.some((item) => item.status === 'COMPLETED') ?? false
  // 시험 목록을 못 불러오면(예: 답안 저장소 503) 기존 안내 카드를 그대로 보여 줌
  const exams = useApiQuery(enrollments.data && !isNotEnrolled ? 'exams' : null, (signal) => fetchExams(signal))
  // 홈은 가장 최근에 신청한 강의의 시험 기준
  const exam = exams.data?.exams.find((item) => item.course_id === courseId) ?? exams.data?.exams[0]
  const course = query.data && loaded ? query.data : null
  const errorMessage = (enrollments.error ?? query.error ?? progressError)?.message
  const summary = course && summarizeProgress(course, completed)
  const remainingMinutes =
    course &&
    allSections(course)
      .filter((section) => !completed.has(section.id))
      .reduce((sum, section) => sum + (section.estimated_minutes ?? 0), 0)

  return (
    <StudyLayout activeMenu="home">
      <h1 className={styles.title}>홈</h1>
      <div className={styles.grid}>
        <section className={styles.study} aria-label="학습하기">
          <header className={styles.studyHeader}>
            <h2>학습하기</h2>
            <Link to="/study">내 강의 ›</Link>
          </header>
          {enrollments.data && !isNotEnrolled ? (
            enrollments.data.items.map((item) => (
              <CourseCard key={item.course_id} courseId={item.course_id} userId={user.id} />
            ))
          ) : (
            <EmptyState icon="study">
              {enrollments.error?.message ??
                (isNotEnrolled ? '수강 중인 강의가 없어요.' : '수강 목록을 불러오고 있어요.')}
            </EmptyState>
          )}
        </section>

        <Card title="내 정보">
          <div className={styles.profile}>
            <strong>{user.nickname}</strong>
            <span>{user.email}</span>
          </div>
          <dl className={styles.facts}>
            <div>
              <dt>완료한 단원</dt>
              <dd>{summary ? `${summary.completedChapters} / ${summary.totalChapters}` : '-'}</dd>
            </div>
            <div>
              <dt>완료한 섹션</dt>
              <dd>{summary ? `${summary.completedSections} / ${summary.totalSections}` : '-'}</dd>
            </div>
            <div>
              <dt>남은 학습 시간</dt>
              <dd>{remainingMinutes === null ? '-' : formatMinutes(remainingMinutes)}</dd>
            </div>
          </dl>
        </Card>

        <Card title="모의시험">
          {exam?.last_result ? (
            <ExamScores exam={exam} />
          ) : (
            <EmptyState
              icon="mock-exam"
              action={
                exam && (exam.course_completed || exam.in_progress_session_id) ? (
                  <ExamAction exam={exam} />
                ) : examOpen ? (
                  <Link className={styles.emptyAction} to="/exams">
                    모의시험 보기 ›
                  </Link>
                ) : (
                  <span className={styles.emptyActionDisabled} aria-disabled="true">
                    모의시험 보기 ›
                  </span>
                )
              }
            >
              {examOpen ? (
                <>
                  카메라로 자리를 확인한 뒤
                  <br />
                  실전처럼 시험을 풀어 볼 수 있어요.
                </>
              ) : (
                <>
                  강의를 모두 수강하면
                  <br />
                  모의시험을 볼 수 있어요.
                </>
              )}
            </EmptyState>
          )}
        </Card>

        <Card title="진도 보기">
          {course ? (
            <ChapterProgress course={course} completed={completed} />
          ) : (
            <EmptyState icon="scores">
              {errorMessage ?? (isNotEnrolled ? '강의를 수강하면 단원별 진도가 보여요.' : '진도를 불러오고 있어요.')}
            </EmptyState>
          )}
        </Card>

        <Card title="AI 질문">
          <EmptyState icon="ai-question">
            단원별 문제를 준비하고 있어요.
            <br />
            열리면 여기에서 풀 수 있어요.
          </EmptyState>
        </Card>
      </div>
    </StudyLayout>
  )
}
