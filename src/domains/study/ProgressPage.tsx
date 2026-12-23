import { useState } from 'react'
import { useNavigate } from 'react-router'
import { errorMessage } from '../../api/client'
import { useApiQuery } from '../../api/useApiQuery'
import { Button } from '../../components/Button'
import { StatusBadge } from '../../components/StatusBadge'
import { useCurrentUser } from '../auth/useCurrentUser'
import { fetchExams } from '../mock-exam/api'
import { formatDateTime } from '../mock-exam/format'
import type { ExamListItem } from '../mock-exam/types'
import { fetchLatestPracticeSets, startPracticeSet } from '../practice/api'
import type { PracticeSetSummary } from '../practice/types'
import { fetchCourseChapters, fetchCourseProgress, fetchCourseStats, fetchMyEnrollments } from './api'
import { allSections, sectionPath, summarizeProgress } from './courseProgress'
import { StudyLayout } from './layout/StudyLayout'
import styles from './progress.module.css'
import type { Chapter, CourseChapters, CourseStats, ExamChapterScore, SectionSummary } from './types'

/** 이 정답률 미만이면 약점으로 강조 */
const WEAK_PERCENT = 70

type ChapterState = 'done' | 'studying' | 'ready' | 'locked'

interface ChapterRow {
  chapter: Chapter
  doneSections: number
  percent: number
  state: ChapterState
  /** 단원 문제의 최근 결과(끝난 풀이). 없으면 null */
  accuracy: number | null
  /** 푸는 중인 단원 문제가 있음 */
  practiceInProgress: boolean
  /** 단원 목록 버튼으로 열 섹션 */
  target: SectionSummary | null
}

interface ProgressData {
  course: CourseChapters
  completed: Set<number>
  currentSectionId: number | null
  stats: CourseStats
  sets: PracticeSetSummary[]
  /** 강의의 모의시험. 시험이 없거나 목록을 못 불러오면 null */
  exam: ExamListItem | null
}

const percentOf = (part: number, whole: number) => (whole ? Math.round((part / whole) * 100) : 0)
const formatDate = (value: string) =>
  new Date(value).toLocaleDateString('ko-KR', { timeZone: 'Asia/Seoul', month: 'numeric', day: 'numeric' })

function buildRows(data: ProgressData): ChapterRow[] {
  return data.course.chapters.map((chapter) => {
    const doneSections = chapter.sections.filter((s) => data.completed.has(s.id)).length
    const hasCurrent = chapter.sections.some((s) => s.id === data.currentSectionId)
    // 섹션은 순서대로 열림. 현재 섹션이 없는 미완료 단원은 아직 열 수 없음
    const state: ChapterState =
      chapter.sections.length > 0 && doneSections === chapter.sections.length
        ? 'done'
        : doneSections > 0
          ? 'studying'
          : hasCurrent
            ? 'ready'
            : 'locked'
    const sets = data.sets.filter((set) => set.chapter_id === chapter.id)
    const finished = sets.find((set) => set.finished_at !== null)
    return {
      chapter,
      doneSections,
      percent: percentOf(doneSections, chapter.sections.length),
      state,
      accuracy: finished ? percentOf(finished.correct_count, finished.total) : null,
      practiceInProgress: sets.some((set) => set.finished_at === null),
      target:
        state === 'done'
          ? (chapter.sections[0] ?? null)
          : (chapter.sections.find((s) => s.id === data.currentSectionId) ?? null),
    }
  })
}

const STATE_BADGE: Record<ChapterState, { tone: 'success' | 'warning' | 'neutral'; label: string; action: string }> =
  {
    done: { tone: 'success', label: '완료', action: '복습하기' },
    studying: { tone: 'warning', label: '학습 중', action: '이어하기' },
    ready: { tone: 'neutral', label: '시작 전', action: '시작하기' },
    locked: { tone: 'neutral', label: '시작 전', action: '시작하기' },
  }

function StatCard({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div className={styles.stat}>
      <span className={styles.statLabel}>{label}</span>
      <span>
        <strong className={styles.statValue}>{value}</strong>
        <span className={styles.statUnit}>{unit}</span>
      </span>
    </div>
  )
}

/** 모의시험 약점 단원: 최근 모의시험에서 단원별 정답률이 가장 낮은 단원(같으면 앞 단원) */
interface ExamWeak {
  chapter: Chapter
  score: ExamChapterScore
  percent: number
}

function findExamWeak(course: CourseChapters, scores: ExamChapterScore[]): ExamWeak | null {
  let weak: ExamWeak | null = null
  for (const score of scores) {
    const chapter = course.chapters.find((c) => c.id === score.chapter_id)
    if (!chapter || score.total === 0) continue
    const percent = percentOf(score.correct, score.total)
    if (weak === null || percent < weak.percent) weak = { chapter, score, percent }
  }
  return weak
}

/** AI 학습 코치 제안 문구. LLM 없이 모의시험 약점 단원과 현재 섹션으로 만듦 */
function coachMessage(
  current: SectionSummary | null,
  currentChapter: Chapter | null | undefined,
  weak: ExamWeak | null,
): string {
  if (weak) {
    const name = `${weak.chapter.chapter_no}단원 '${weak.chapter.title}'`
    return weak.percent < WEAK_PERCENT
      ? `최근 모의시험에서 ${weak.chapter.chapter_no}단원 정답률이 ${weak.percent}%로 가장 낮아요. ${name}을 복습하고 단원 문제를 다시 풀어 보세요.`
      : `최근 모의시험에서 모든 단원 정답률이 ${WEAK_PERCENT}% 이상이에요. 가장 낮은 ${name}(${weak.percent}%)을 한 번 더 복습해 보세요.`
  }
  if (current && currentChapter) {
    const minutes = current.estimated_minutes ? ` ${current.estimated_minutes}분` : ''
    return `오늘은 ${currentChapter.chapter_no}단원 ${current.task} '${current.title}'부터${minutes} 학습해 보세요. 강의를 마치고 모의시험을 보면 약한 단원을 찾아 드려요.`
  }
  return '모든 단원을 마쳤어요. 모의시험을 보면 약한 단원을 찾아 드려요.'
}

function rateClass(rate: number | null): string {
  return rate === null ? styles.rate : styles.rateValue
}

/** 모의시험 요약. 최근·최고 점수와 응시 버튼(홈 카드와 같은 규칙) */
function ExamSummary({ exam }: { exam: ExamListItem | null }) {
  const navigate = useNavigate()
  if (!exam) {
    return (
      <section className={styles.examCard} aria-label="모의시험">
        <h2>모의시험</h2>
        <p className={styles.muted}>모의시험 정보를 불러오지 못했어요.</p>
      </section>
    )
  }
  const last = exam.last_result
  // 서버도 수강 완료 전 응시 시작을 막음(403 EXAM_COURSE_NOT_COMPLETED)
  const action = exam.in_progress_session_id
    ? { label: '이어서 응시하기', to: `/exam-sessions/${exam.in_progress_session_id}` }
    : exam.course_completed
      ? { label: last ? '재응시하기' : '응시하기', to: `/exams/${exam.exam_id}/start` }
      : null
  return (
    <section className={styles.examCard} aria-label="모의시험">
      <header className={styles.sectionHeader}>
        <h2>모의시험</h2>
        <span className={styles.muted}>
          {exam.title} · {exam.question_count}문항 · {exam.time_limit_min}분 · 합격선 72%
        </span>
      </header>
      {last ? (
        <dl className={styles.examFacts}>
          <div>
            <dt>최근 점수</dt>
            <dd>
              <strong>{last.score}</strong>점{' '}
              <StatusBadge tone={last.passed ? 'success' : 'error'} label={last.passed ? '합격' : '불합격'} />
            </dd>
          </div>
          <div>
            <dt>최고 점수</dt>
            <dd>
              <strong>{exam.best_score ?? last.score}</strong>점
            </dd>
          </div>
          <div>
            <dt>최근 응시</dt>
            <dd>
              {formatDateTime(last.ended_at)}
              {last.status === 'TIMED_OUT' && ' · 시간 종료'}
            </dd>
          </div>
        </dl>
      ) : (
        <p className={styles.muted}>
          {exam.course_completed || exam.in_progress_session_id
            ? '아직 끝낸 응시가 없어요. 카메라로 자리를 확인한 뒤 실전처럼 풀어 볼 수 있어요.'
            : '강의를 모두 수강하면 모의시험을 볼 수 있어요.'}
        </p>
      )}
      <div className={styles.examActions}>
        {last && (
          <Button onClick={() => void navigate(`/exam-sessions/${last.session_id}/result`)}>결과 보기</Button>
        )}
        {action && (
          <Button variant="primary" onClick={() => void navigate(action.to)}>
            {action.label}
          </Button>
        )}
      </div>
    </section>
  )
}

/** 진도 보기. 가장 최근에 신청한 강의 기준으로 단원별 진도, 단원 문제 정답률, 학습 통계를 보여 줌 */
export function ProgressPage() {
  const user = useCurrentUser()
  const navigate = useNavigate()
  const query = useApiQuery(`progress-page:${user.id}`, async (signal): Promise<ProgressData | null> => {
    // 수강 과정이 하나라 가장 최근에 신청한 강의 기준(홈, AI 질문과 같음)
    const courseId = (await fetchMyEnrollments(signal)).items[0]?.course_id
    if (courseId === undefined) return null
    const [course, progress, stats, sets, exams] = await Promise.all([
      fetchCourseChapters(courseId, signal),
      fetchCourseProgress(courseId, signal),
      fetchCourseStats(courseId, signal),
      fetchLatestPracticeSets(signal),
      // 시험 목록을 못 불러와도(예: 답안 저장소 503) 진도는 보여 줌
      fetchExams(signal).catch(() => null),
    ])
    return {
      course,
      completed: new Set(progress.completed_section_ids),
      currentSectionId: progress.current_section_id,
      stats,
      sets,
      exam: exams?.exams.find((item) => item.course_id === courseId) ?? null,
    }
  })
  const [startingId, setStartingId] = useState<number | null>(null)
  const [startError, setStartError] = useState<string | null>(null)

  // 단원 문제 풀이 시작(푸는 중이면 이어서, 끝났으면 다시 풀기)
  async function startPractice(chapterId: number) {
    setStartingId(chapterId)
    setStartError(null)
    try {
      const set = await startPracticeSet(chapterId)
      void navigate(`/practice/sets/${set.id}`)
    } catch (error) {
      setStartError(errorMessage(error))
      setStartingId(null)
    }
  }

  const data = query.data
  if (!data) {
    return (
      <StudyLayout activeMenu="scores">
        <h1 className={styles.title}>내 진도</h1>
        <p className={styles.status} role={query.status === 'error' ? 'alert' : 'status'}>
          {query.status === 'error'
            ? errorMessage(query.error)
            : data === null
              ? '수강 중인 강의가 없어요. 강의를 수강하면 진도가 보여요.'
              : '진도를 불러오고 있어요.'}
        </p>
      </StudyLayout>
    )
  }

  const rows = buildRows(data)
  const summary = summarizeProgress(data.course, data.completed)
  // AI 질문하기 정답률: 완료한 단원의 AI가 질문하기 답안 전체(재응시 포함) 기준
  const { practice_answered_count: answered, practice_correct_count: correct } = data.stats
  const quizPercent = answered ? percentOf(correct, answered) : null
  // 약점 단원·코치 제안은 최근 모의시험의 단원별 정답률 기준(exam_questions.chapter_id)
  const weak = findExamWeak(data.course, data.stats.exam_chapter_scores)
  const weakRow = weak && rows.find((row) => row.chapter.id === weak.chapter.id)
  const examPercent = new Map(
    data.stats.exam_chapter_scores
      .filter((score) => score.total > 0)
      .map((score) => [score.chapter_id, percentOf(score.correct, score.total)]),
  )
  const exam = data.exam
  const current = allSections(data.course).find((s) => s.id === data.currentSectionId) ?? null
  const currentChapter = current && data.course.chapters.find((c) => c.sections.some((s) => s.id === current.id))
  const remainingMinutes = allSections(data.course)
    .filter((s) => !data.completed.has(s.id))
    .reduce((sum, s) => sum + (s.estimated_minutes ?? 0), 0)

  return (
    <StudyLayout activeMenu="scores">
      <h1 className={styles.title}>내 진도</h1>
      <p className={styles.lead}>
        {data.course.course_title} · 진도 {summary.percent}%
        {remainingMinutes > 0 && ` · 남은 학습 약 ${remainingMinutes}분`}
      </p>

      <div className={styles.stats}>
        <StatCard
          label="완료 단원"
          value={String(summary.completedChapters)}
          unit={` / ${summary.totalChapters} 단원`}
        />
        <StatCard
          label="AI 질문하기 정답률"
          value={quizPercent === null ? '-' : String(quizPercent)}
          unit={answered ? `% · ${correct}/${answered}문항` : '%'}
        />
        <StatCard
          label="모의시험 최고 점수"
          value={exam?.best_score == null ? '-' : String(exam.best_score)}
          unit={exam?.last_result ? `점 · 최근 ${exam.last_result.score}점` : '점'}
        />
        <StatCard label="튜터 질문" value={String(data.stats.tutor_question_count)} unit="회" />
        <StatCard label="연속 학습" value={String(data.stats.streak_days)} unit="일" />
      </div>

      {startError && (
        <p className={styles.error} role="alert">
          {startError}
        </p>
      )}

      <div className={styles.middle}>
        <section className={styles.chart} aria-label="단원별 진도와 정답률">
          <header className={styles.sectionHeader}>
            <h2>단원별 진도와 정답률</h2>
            <span className={styles.muted}>전체 {rows.length}단원</span>
          </header>
          <ul className={styles.chartList}>
            <li className={styles.chartHead} aria-hidden="true">
              <span>단원</span>
              <span>진도</span>
              <span />
              <span>AI 질문하기</span>
              <span>모의시험</span>
            </li>
            {rows.map((row) => {
              const examRate = examPercent.get(row.chapter.id)
              return (
                <li key={row.chapter.id}>
                  <span className={styles.chartTitle}>
                    {row.chapter.chapter_no}. {row.chapter.title}
                  </span>
                  <span className={styles.track} aria-hidden="true">
                    <span style={{ width: `${row.percent}%` }} />
                  </span>
                  <span className={styles.chartPercent}>{row.percent}%</span>
                  <span className={rateClass(row.accuracy)}>
                    {row.accuracy !== null ? `${row.accuracy}%` : row.state === 'studying' ? '진행 중' : '-'}
                  </span>
                  <span className={rateClass(examRate ?? null)}>
                    {examRate === undefined ? '-' : `${examRate}%`}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>

        <section className={styles.panel} aria-label="약점 단원">
          <h2>약점 단원</h2>
          {weak ? (
            <>
              <span className={weak.percent < WEAK_PERCENT ? styles.pillWeak : styles.pill}>
                모의시험 정답률 {weak.percent}%
              </span>
              <strong className={styles.panelTitle}>
                {weak.chapter.chapter_no}. {weak.chapter.title}
              </strong>
              <p className={styles.muted}>
                최근 모의시험
                {data.stats.exam_ended_at && `(${formatDate(data.stats.exam_ended_at)})`}에서 이 단원 {weak.score.total}
                문항 중 {weak.score.total - weak.score.correct}문항을 틀렸어요.
              </p>
              <Button
                className={`${styles.coachButton} ${styles.panelButton}`}
                disabled={startingId !== null}
                onClick={() => void startPractice(weak.chapter.id)}
              >
                {startingId === weak.chapter.id
                  ? '여는 중'
                  : weakRow?.practiceInProgress
                    ? `${weak.chapter.chapter_no}단원 문제 이어서 풀기`
                    : `${weak.chapter.chapter_no}단원 문제 다시 풀기`}
              </Button>
            </>
          ) : (
            <p className={styles.muted}>모의시험을 보면 단원별 정답률로 약한 단원을 알려 드려요.</p>
          )}
        </section>

        <ExamSummary exam={exam} />

        <section className={styles.panel} aria-label="AI 학습 코치 제안">
          <h2>AI 학습 코치 제안</h2>
          <p className={styles.coach}>{coachMessage(current, currentChapter, weak)}</p>
          {weak && weak.chapter.sections[0] ? (
            <Button
              className={`${styles.coachButton} ${styles.panelButton}`}
              onClick={() => void navigate(sectionPath(data.course.course_id, weak.chapter.sections[0]!.id))}
            >
              {weak.chapter.chapter_no}단원 복습하기 ▶
            </Button>
          ) : current ? (
            <Button
              className={`${styles.coachButton} ${styles.panelButton}`}
              onClick={() => void navigate(sectionPath(data.course.course_id, current.id))}
            >
              이어서 학습하기 ▶
            </Button>
          ) : (
            <Button className={`${styles.coachButton} ${styles.panelButton}`} onClick={() => void navigate('/exams')}>
              모의시험 보기 ▶
            </Button>
          )}
        </section>
      </div>

      <section className={styles.list} aria-label="단원 목록">
        <header className={styles.sectionHeader}>
          <h2>단원 목록</h2>
          <span className={styles.muted}>섹션 완료 기준</span>
        </header>
        <ul>
          {rows.map((row) => {
            const badge = STATE_BADGE[row.state]
            return (
              <li key={row.chapter.id} className={styles.listItem}>
                <span className={`${styles.marker} ${styles[row.state]}`} aria-hidden="true">
                  {row.state === 'done' ? '✓' : ''}
                </span>
                <div className={styles.listText}>
                  <strong className={row.state === 'locked' ? styles.lockedTitle : undefined}>
                    {row.chapter.chapter_no}. {row.chapter.title}
                  </strong>
                  <span className={styles.muted}>
                    섹션 {row.doneSections}/{row.chapter.sections.length}
                  </span>
                </div>
                <StatusBadge tone={badge.tone} label={badge.label} />
                <Button
                  variant={row.state === 'studying' || row.state === 'ready' ? 'primary' : 'outline'}
                  disabled={!row.target}
                  title={row.target ? undefined : '앞 단원을 마치면 열려요'}
                  onClick={() => row.target && void navigate(sectionPath(data.course.course_id, row.target.id))}
                >
                  {badge.action}
                </Button>
              </li>
            )
          })}
        </ul>
      </section>
    </StudyLayout>
  )
}
