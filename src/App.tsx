import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { HarnessEventsPage } from './domains/admin/harness-events/HarnessEventsPage'
import { HarnessRulesPage } from './domains/admin/harness-rules/HarnessRulesPage'
import { MonitoringPage } from './domains/admin/monitoring/MonitoringPage'
import { AuthProvider } from './domains/auth/AuthProvider'
import { LoginPage } from './domains/auth/LoginPage'
import { RequireAuth } from './domains/auth/RequireAuth'
import { SignupPage } from './domains/auth/SignupPage'
import { LandingPage } from './domains/landing/LandingPage'
import { DashboardPage } from './domains/study/DashboardPage'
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
            path="/admin/monitoring"
            element={
              <RequireAuth roles={['ADMIN']}>
                <MonitoringPage />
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
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
