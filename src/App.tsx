import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuditLogsPage } from './domains/admin/audit-logs/AuditLogsPage'
import { DashboardPage as AdminDashboardPage } from './domains/admin/dashboard/DashboardPage'
import { HarnessEventsPage } from './domains/admin/harness-events/HarnessEventsPage'
import { HarnessRulesPage } from './domains/admin/harness-rules/HarnessRulesPage'
import { MonitoringPage } from './domains/admin/monitoring/MonitoringPage'
import { QuestionCorrectionsPage } from './domains/admin/question-corrections/QuestionCorrectionsPage'
import { YoloPage } from './domains/admin/yolo/YoloPage'
import { AppealHistoryPage } from './domains/appeal/AppealHistoryPage'
import { AuthProvider } from './domains/auth/AuthProvider'
import { LoginPage } from './domains/auth/LoginPage'
import { RequireAuth } from './domains/auth/RequireAuth'
import { SignupPage } from './domains/auth/SignupPage'
import { CourseListPage } from './domains/course/CourseListPage'
import { AppealsPage } from './domains/instructor/appeals/AppealsPage'
import { InstructorHomePage } from './domains/instructor/home/InstructorHomePage'
import { LandingPage } from './domains/landing/LandingPage'
import { ExamListPage } from './domains/mock-exam/ExamListPage'
import { ExamResultPage } from './domains/mock-exam/ExamResultPage'
import { ExamSessionPage } from './domains/mock-exam/ExamSessionPage'
import { ExamStartPage } from './domains/mock-exam/ExamStartPage'
import { ExamYoloProvider } from './domains/mock-exam/yolo/ExamYoloProvider'
import { PracticeHomePage } from './domains/practice/PracticeHomePage'
import { PracticeSetPage } from './domains/practice/PracticeSetPage'
import { DashboardPage } from './domains/study/DashboardPage'
import { MyInfoPage } from './domains/study/MyInfoPage'
import { ProgressPage } from './domains/study/ProgressPage'
import { StudyHomePage } from './domains/study/StudyHomePage'
import { StudySessionPage } from './domains/study/StudySessionPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route
            path="/home"
            element={
              <RequireAuth roles={['STUDENT']}>
                <DashboardPage />
              </RequireAuth>
            }
          />
          <Route
            path="/courses"
            element={
              <RequireAuth roles={['STUDENT']}>
                <CourseListPage />
              </RequireAuth>
            }
          />
          <Route
            path="/study"
            element={
              <RequireAuth roles={['STUDENT']}>
                <StudyHomePage />
              </RequireAuth>
            }
          />
          <Route
            path="/study/courses/:courseId/sections/:sectionId"
            element={
              <RequireAuth roles={['STUDENT']}>
                <StudySessionPage />
              </RequireAuth>
            }
          />
          <Route
            path="/my-info"
            element={
              <RequireAuth roles={['STUDENT']}>
                <MyInfoPage />
              </RequireAuth>
            }
          />
          <Route
            path="/progress"
            element={
              <RequireAuth roles={['STUDENT']}>
                <ProgressPage />
              </RequireAuth>
            }
          />
          <Route
            path="/practice"
            element={
              <RequireAuth roles={['STUDENT']}>
                <PracticeHomePage />
              </RequireAuth>
            }
          />
          <Route
            path="/practice/sets/:setId"
            element={
              <RequireAuth roles={['STUDENT']}>
                <PracticeSetPage />
              </RequireAuth>
            }
          />
          <Route
            path="/appeals"
            element={
              <RequireAuth roles={['STUDENT']}>
                <AppealHistoryPage />
              </RequireAuth>
            }
          />
          <Route
            path="/exams"
            element={
              <RequireAuth roles={['STUDENT']}>
                <ExamListPage />
              </RequireAuth>
            }
          />
          {/* 시작 전 확인과 응시 화면은 카메라·모델을 함께 씀. 이 묶음을 벗어나면 카메라를 끔 */}
          <Route
            element={
              <RequireAuth roles={['STUDENT']}>
                <ExamYoloProvider />
              </RequireAuth>
            }
          >
            <Route path="/exams/:examId/start" element={<ExamStartPage />} />
            <Route path="/exam-sessions/:sessionId" element={<ExamSessionPage />} />
          </Route>
          <Route
            path="/exam-sessions/:sessionId/result"
            element={
              <RequireAuth roles={['STUDENT']}>
                <ExamResultPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/yolo"
            element={
              <RequireAuth roles={['ADMIN']}>
                <YoloPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireAuth roles={['ADMIN']}>
                <AdminDashboardPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/monitoring"
            element={
              <RequireAuth roles={['ADMIN']}>
                <MonitoringPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/audit-logs"
            element={
              <RequireAuth roles={['ADMIN']}>
                <AuditLogsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/harness-rules"
            element={
              <RequireAuth roles={['ADMIN']}>
                <HarnessRulesPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/harness-events"
            element={
              <RequireAuth roles={['ADMIN']}>
                <HarnessEventsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/question-corrections"
            element={
              <RequireAuth roles={['ADMIN']}>
                <QuestionCorrectionsPage />
              </RequireAuth>
            }
          />
          <Route
            path="/instructor"
            element={
              <RequireAuth roles={['INSTRUCTOR']}>
                <InstructorHomePage />
              </RequireAuth>
            }
          />
          <Route
            path="/instructor/appeals"
            element={
              <RequireAuth roles={['INSTRUCTOR']}>
                <AppealsPage />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
