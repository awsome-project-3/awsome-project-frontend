import { Link } from 'react-router'
import { errorMessage } from '../../api/client'
import { useApiQuery } from '../../api/useApiQuery'
import { StatusBadge } from '../../components/StatusBadge'
import { StudyLayout } from '../study/layout/StudyLayout'
import { fetchExams } from './api'
import { formatDateTime } from './format'
import styles from './mockExam.module.css'

export function ExamListPage() {
  const query = useApiQuery('exams', (signal) => fetchExams(signal))

  return (
    <StudyLayout activeMenu="mock-exam">
      <h1 className={styles.pageTitle}>모의시험</h1>
      <p className={styles.lead}>
        실제 시험과 같은 문항 수·제한 시간으로 실력을 점검해요. 응시 중에는 카메라로 자리를 확인합니다.
      </p>

      {query.status === 'loading' && (
        <p className={styles.status} role="status">
          시험 목록을 불러오고 있어요
        </p>
      )}
      {query.status === 'error' && (
        <p className={styles.errorText} role="alert">
          {errorMessage(query.error)}
        </p>
      )}
      {query.status === 'success' && query.data.exams.length === 0 && (
        <p className={styles.status}>응시할 수 있는 모의시험이 없어요. 강의를 수강 신청하면 시험이 열려요.</p>
      )}

      <ul className={styles.examList}>
        {query.data?.exams.map((exam) => (
          <li key={exam.exam_id} className={styles.examCard}>
            <div className={styles.examInfo}>
              <span className={styles.courseName}>{exam.course_title}</span>
              <h2 className={styles.examTitle}>{exam.title}</h2>
              <p className={styles.muted}>
                {exam.question_count}문항 · {exam.time_limit_min}분 · 합격 기준 정답률 72%
              </p>
              {!exam.course_completed && !exam.in_progress_session_id && (
                <p className={styles.muted}>강의를 모두 수강하면 응시할 수 있어요.</p>
              )}
              {exam.last_result && (
                <p className={styles.lastResult}>
                  최근 결과 {exam.last_result.score}점{' '}
                  <StatusBadge
                    tone={exam.last_result.passed ? 'success' : 'error'}
                    label={exam.last_result.passed ? '합격' : '불합격'}
                  />{' '}
                  <span className={styles.muted}>
                    {formatDateTime(exam.last_result.ended_at)}
                    {exam.last_result.status === 'TIMED_OUT' && ' · 시간 종료'}
                  </span>
                </p>
              )}
            </div>
            <div className={styles.examActions}>
              {exam.last_result && (
                <Link className={styles.linkOutline} to={`/exam-sessions/${exam.last_result.session_id}/result`}>
                  결과 보기
                </Link>
              )}
              {exam.in_progress_session_id ? (
                <Link className={styles.linkPrimary} to={`/exam-sessions/${exam.in_progress_session_id}`}>
                  이어서 응시하기
                </Link>
              ) : !exam.course_completed ? (
                // 서버도 수강 완료 전 응시 시작을 막음(403 EXAM_COURSE_NOT_COMPLETED)
                <span className={styles.linkDisabled} aria-disabled="true">
                  응시하기
                </span>
              ) : (
                <Link className={styles.linkPrimary} to={`/exams/${exam.exam_id}/start`}>
                  {/* 이전 결과가 있으면 새 세션으로 다시 푸는 것임을 알림 */}
                  {exam.last_result ? '재응시하기' : '응시하기'}
                </Link>
              )}
            </div>
          </li>
        ))}
      </ul>
    </StudyLayout>
  )
}
