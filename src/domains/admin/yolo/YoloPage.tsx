import { useEffect, useRef, useState } from 'react'
import { Button } from '../../../components/Button'
import { Card } from '../../../components/Card'
import { AdminLayout } from '../layout/AdminLayout'
import type {
  BoardSummary,
  CourseBoard,
  DisplayState,
  EventHealth,
  Health,
  LiveSession,
  SeatState,
  YoloBoard,
  YoloEvent,
} from './types'
import { fetchYoloEvents } from './api'
import { EVENT_LIMIT, EVENT_LIMIT_MORE, REFRESH_INTERVAL_MS, useYoloBoard } from './useYoloBoard'
import styles from './yolo.module.css'

const DISPLAY: Record<DisplayState, { label: string; className: string }> = {
  IN_EXAM: { label: '응시 중', className: styles.inExam },
  AWAY: { label: '자리 비움', className: styles.away },
  CAMERA_ERROR: { label: '카메라 오류', className: styles.gray },
  INFERENCE_DOWN: { label: '추론 장애', className: styles.gray },
  DISCONNECTED: { label: '연결 끊김', className: styles.gray },
}

/** 범례는 색 기준 세 묶음. 회색은 장치·연결 문제를 한데 묶는다 */
const LEGEND = [
  { label: '응시 중', className: styles.inExam },
  { label: '자리 비움', className: styles.away },
  { label: '카메라 오류·추론 장애·연결 끊김', className: styles.gray },
] as const

const HEALTH_TEXT: Record<Exclude<Health, 'OK'>, string> = {
  CAMERA_ERROR: '카메라 오류',
  INFERENCE_ERROR: '추론 오류',
  INFERENCE_DOWN: '추론 장애',
  DISCONNECTED: '연결 끊김',
}

const clockSeconds = new Intl.DateTimeFormat('ko-KR', {
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
})

function secondsBetween(later: string, earlier: string | null): number | null {
  if (!earlier) return null
  return Math.max(0, Math.round((Date.parse(later) - Date.parse(earlier)) / 1000))
}

/** 42 → "0:42" */
function minutesSeconds(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`
}

/** 회색 세 상태를 합친 "확인 필요" 수 */
function needsCheck(summary: BoardSummary) {
  return summary.camera_error + summary.inference_down + summary.disconnected
}

/** 세션 종료 이벤트 문구 */
const END_TEXT: Record<Exclude<EventHealth, Health>, string> = {
  SUBMITTED: '제출 완료',
  TIMED_OUT: '시간 종료',
}

/** 이벤트 한 건의 상태. 세션 종료 > 장치 문제 > 자리 판정 순 */
function eventState(seat: SeatState, health: EventHealth): { label: string; className: string } {
  if (health === 'SUBMITTED' || health === 'TIMED_OUT') return { label: END_TEXT[health], className: styles.gray }
  if (health !== 'OK') return { label: HEALTH_TEXT[health], className: styles.gray }
  if (seat === 'AWAY') return { label: '자리 비움', className: styles.away }
  if (seat === 'SEATED') return { label: '응시 중', className: styles.inExam }
  return { label: '확인 불가', className: styles.gray }
}

/** 최근 순 목록에서 같은 세션의 바로 이전 이벤트. 목록 밖(50건 이전)이면 null */
function previousEvents(events: YoloEvent[]): Map<number, YoloEvent | null> {
  const prev = new Map<number, YoloEvent | null>()
  const lastSeen = new Map<string, YoloEvent>()
  for (let i = events.length - 1; i >= 0; i--) {
    const event = events[i]
    prev.set(event.event_id, lastSeen.get(event.session_id) ?? null)
    lastSeen.set(event.session_id, event)
  }
  return prev
}

function StateText({ label, className }: { label: string; className: string }) {
  return (
    <span className={`${styles.state} ${className}`}>
      <span className={styles.dot} aria-hidden="true" />
      {label}
    </span>
  )
}

function SessionTile({
  session,
  board,
  selected,
  onSelect,
}: {
  session: LiveSession
  board: YoloBoard
  selected: boolean
  onSelect: () => void
}) {
  const { label, className } = DISPLAY[session.display_state]
  const heartbeatAgo = secondsBetween(board.server_time, session.last_heartbeat_at)
  const received =
    heartbeatAgo === null
      ? '없음'
      : heartbeatAgo < board.thresholds.disconnect_seconds
        ? '정상'
        : `${heartbeatAgo}초 전`
  const awayDetected = session.display_state === 'IN_EXAM' && session.away_seconds !== null

  return (
    <li>
      <button
        type="button"
        className={`${styles.tile} ${className} ${selected ? styles.selected : ''}`}
        aria-pressed={selected}
        title={selected ? '이벤트 전체 보기' : '이 응시자 이벤트만 보기'}
        onClick={onSelect}
      >
        <span className={styles.tileName}>
          <span className={styles.dot} aria-hidden="true" />
          {session.student_name}
        </span>
        <span className={styles.tileState}>
          {label}
          {session.display_state === 'AWAY' && session.away_seconds !== null && ` ${minutesSeconds(session.away_seconds)}`}
        </span>
        {awayDetected && <span className={styles.tileMeta}>자리 비움 감지 {session.away_seconds}초</span>}
        <span className={styles.tileMeta}>
          모델 {session.model_version ?? '-'} · {session.fps === null ? '-' : Math.round(session.fps)} FPS
        </span>
        <span className={styles.tileMeta}>마지막 수신 {received}</span>
      </button>
    </li>
  )
}

function CourseSummary({ course, index }: { course: CourseBoard; index: number }) {
  const { summary } = course
  const check = needsCheck(summary)
  const segments = [
    { count: summary.in_exam, className: styles.inExam },
    { count: summary.away, className: styles.away },
    { count: check, className: styles.gray },
  ]
  return (
    <li className={styles.courseSummary}>
      <strong>
        과목 {index + 1} <span className={styles.sub}>{course.course_title}</span>
      </strong>
      <div className={styles.bar} aria-hidden="true">
        {segments.map(
          (segment, i) =>
            segment.count > 0 && (
              <span key={i} className={segment.className} style={{ flexGrow: segment.count }} />
            ),
        )}
      </div>
      <p className={styles.sub}>
        응시 중 {summary.in_exam} · 자리 비움 {summary.away} · 확인 필요 {check}
      </p>
    </li>
  )
}

/** 배포된 모델 버전별 응시자 수와 평균 FPS·신뢰도. 응시 PC가 보낸 Heartbeat 값 기준 */
function ModelStatus({ sessions }: { sessions: LiveSession[] }) {
  const byVersion = new Map<string, LiveSession[]>()
  for (const session of sessions) {
    const key = session.model_version ?? '수신 전'
    byVersion.set(key, [...(byVersion.get(key) ?? []), session])
  }
  const average = (list: LiveSession[], pick: (s: LiveSession) => number | null) => {
    const values = list.map(pick).filter((v): v is number => v !== null)
    return values.length === 0 ? null : values.reduce((a, b) => a + b, 0) / values.length
  }
  const versions = [...byVersion.entries()].sort((a, b) => b[1].length - a[1].length)

  if (versions.length === 0) return <p className={styles.sub}>응시 중인 PC가 없어요.</p>

  return (
    <dl className={styles.modelFacts}>
      <div>
        <dt>배포 버전</dt>
        <dd>{versions.map(([version, list]) => `${version} (${list.length}명)`).join(' · ')}</dd>
      </div>
      <div>
        <dt>평균 FPS</dt>
        <dd>
          {versions
            .map(([version, list]) => {
              const fps = average(list, (s) => s.fps)
              return `${version} ${fps === null ? '-' : fps.toFixed(1)}`
            })
            .join(' · ')}
        </dd>
      </div>
      <div>
        <dt>평균 신뢰도</dt>
        <dd>
          {versions
            .map(([version, list]) => {
              const confidence = average(list, (s) => s.confidence)
              return `${version} ${confidence === null ? '-' : confidence.toFixed(2)}`
            })
            .join(' · ')}
        </dd>
      </div>
    </dl>
  )
}

/** tall: 더보기 팝업용 높은 목록, fill: 남은 높이를 채우고 넘치면 스크롤 */
function EventList({ events, tall = false, fill = false }: { events: YoloEvent[]; tall?: boolean; fill?: boolean }) {
  const prev = previousEvents(events)
  return (
    <ol className={`${styles.events} ${tall ? styles.eventsTall : ''} ${fill ? styles.eventsFill : ''}`}>
      {events.map((event) => {
        const before = prev.get(event.event_id)
        const after = eventState(event.seat_state, event.health)
        const from = before ? eventState(before.seat_state, before.health) : null
        return (
          <li key={event.event_id}>
            <time dateTime={event.occurred_at}>{clockSeconds.format(new Date(event.occurred_at))}</time>
            <strong>{event.student_name}</strong>
            <span className={`${styles.transition} ${after.className}`}>
              {from ? `${from.label} → ${after.label}` : after.label}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

/** 더보기 팝업: 열 때 최근 1000건을 한 번 불러온다. 5초 자동 갱신은 하지 않는다 */
function EventsDialog({ sessionId, onClose }: { sessionId: string | null; onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [events, setEvents] = useState<YoloEvent[] | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    dialogRef.current?.showModal()
    const controller = new AbortController()
    fetchYoloEvents(sessionId, EVENT_LIMIT_MORE, controller.signal).then(
      (data) => setEvents(data.events),
      () => {
        if (!controller.signal.aborted) setFailed(true)
      },
    )
    return () => controller.abort()
  }, [sessionId])

  return (
    // Esc나 바깥(배경) 클릭으로도 닫힌다
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label="상태 변경 이벤트 전체"
      onClose={onClose}
      onClick={(e) => e.target === e.currentTarget && dialogRef.current?.close()}
    >
      <header className={styles.dialogHeader}>
        <h2>상태 변경 이벤트 · {sessionId ? '선택한 응시자' : '전체'}</h2>
        <Button onClick={() => dialogRef.current?.close()}>닫기</Button>
      </header>
      {failed ? (
        <p className={styles.sub}>이벤트를 불러오지 못했어요.</p>
      ) : events === null ? (
        <p className={styles.sub}>불러오는 중이에요.</p>
      ) : events.length === 0 ? (
        <p className={styles.sub}>기록된 이벤트가 없어요.</p>
      ) : (
        <EventList events={events} tall />
      )}
      <p className={styles.footnote}>
        최근 {EVENT_LIMIT_MORE}건까지{events ? ` · ${events.length}건 표시` : ''} · 열었을 때 기준이며 자동 갱신하지 않아요
      </p>
    </dialog>
  )
}

export function YoloPage() {
  const [selectedSession, setSelectedSession] = useState<string | null>(null)
  const [selectedCourse, setSelectedCourse] = useState<number | null>(null)
  const [showAllEvents, setShowAllEvents] = useState(false)
  const { board, events, failed, updatedAt } = useYoloBoard(selectedSession)

  // 고른 과목이 상태판에서 빠지면(모두 종료) 첫 과목을 보여 준다
  const course = board?.courses.find((c) => c.course_id === selectedCourse) ?? board?.courses[0] ?? null

  return (
    <AdminLayout activeMenu="yolo">
      <div className={styles.stack}>
        <div className={styles.toolbar}>
          <div>
            <h1 className={styles.pageTitle}>비전 관제 · 모의시험 응시 현황</h1>
            <p className={styles.sub}>
              영상은 서버로 오지 않아요. 상태 이벤트와 10초 Heartbeat로 표시하고,{' '}
              {board ? `${board.thresholds.disconnect_seconds}초` : '일정 시간'} 미수신이면 연결 끊김
            </p>
            <p className={styles.sub}>
              {REFRESH_INTERVAL_MS / 1000}초마다 자동 갱신
              {updatedAt && ` · 마지막 갱신 ${clockSeconds.format(updatedAt)}`}
            </p>
          </div>
        </div>

        {failed && (
          <div className={styles.errorNotice} role="alert">
            {board ? '최신 상태를 불러오지 못했어요. 마지막으로 받은 값을 보여 드려요.' : '관제 상태를 불러오지 못했어요.'}
          </div>
        )}
        {!board && !failed && (
          <p className={styles.loading} role="status">
            관제 상태를 불러오고 있어요
          </p>
        )}

        {board && (
          <>
            <div className={styles.tabBar}>
              <div className={styles.tabs} role="tablist" aria-label="과목">
                {board.courses.map((c, i) => (
                  <button
                    key={c.course_id}
                    type="button"
                    role="tab"
                    className={styles.tab}
                    aria-selected={c.course_id === course?.course_id}
                    onClick={() => setSelectedCourse(c.course_id)}
                  >
                    과목 {i + 1} · {c.course_title} ({c.sessions.length}명)
                  </button>
                ))}
              </div>
              <ul className={styles.legend} aria-label="상태 범례">
                {LEGEND.map((item) => (
                  <li key={item.label}>
                    <StateText label={item.label} className={item.className} />
                  </li>
                ))}
              </ul>
            </div>

            <div className={styles.columns}>
              <div className={styles.column}>
                <section className={styles.panel} aria-label="응시자 상태">
                  {course ? (
                    <ul className={styles.tiles}>
                      {course.sessions.map((session) => (
                        <SessionTile
                          key={session.session_id}
                          session={session}
                          board={board}
                          selected={selectedSession === session.session_id}
                          onSelect={() =>
                            setSelectedSession((current) =>
                              current === session.session_id ? null : session.session_id,
                            )
                          }
                        />
                      ))}
                    </ul>
                  ) : (
                    <p className={styles.loading}>지금 응시 중인 시험이 없어요.</p>
                  )}
                </section>

                <div className={styles.fill}>
                  <Card title="엣지 모델 현황">
                    <ModelStatus sessions={board.courses.flatMap((c) => c.sessions)} />
                  </Card>
                </div>
              </div>

              {/* 두 열 높이를 맞추고 마지막 카드가 남은 높이를 채운다. 이벤트 목록은 그 안에서 스크롤 */}
              <div className={styles.column}>
                <Card title="과목별 집계">
                  {board.courses.length === 0 ? (
                    <p className={styles.sub}>진행 중인 과목이 없어요.</p>
                  ) : (
                    <ul className={styles.courseSummaries}>
                      {board.courses.map((c, i) => (
                        <CourseSummary key={c.course_id} course={c} index={i} />
                      ))}
                    </ul>
                  )}
                </Card>

                <div className={styles.fill}>
                  <Card
                    title={selectedSession ? '상태 변경 이벤트 · 선택한 응시자' : '상태 변경 이벤트'}
                    action={
                      <div className={styles.cardActions}>
                        {selectedSession && <Button onClick={() => setSelectedSession(null)}>전체 보기</Button>}
                        <Button onClick={() => setShowAllEvents(true)}>더보기</Button>
                      </div>
                    }
                  >
                    {events && events.length > 0 ? (
                      <EventList events={events} fill />
                    ) : (
                      <p className={styles.sub}>{events ? '기록된 이벤트가 없어요.' : '불러오는 중이에요.'}</p>
                    )}
                    <p className={styles.footnote}>최근 {EVENT_LIMIT}건 · 영상 원본은 저장하지 않아요</p>
                  </Card>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      {showAllEvents && <EventsDialog sessionId={selectedSession} onClose={() => setShowAllEvents(false)} />}
    </AdminLayout>
  )
}
