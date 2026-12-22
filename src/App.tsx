import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { HarnessRulesPage } from './domains/admin/harness-rules/HarnessRulesPage'
import { MonitoringPage } from './domains/admin/monitoring/MonitoringPage'
import { AuthProvider } from './domains/auth/AuthProvider'
import { LoginPage } from './domains/auth/LoginPage'
import { RequireAuth } from './domains/auth/RequireAuth'
import { StudyHomePage } from './domains/study/StudyHomePage'
import { StudySessionPage } from './domains/study/StudySessionPage'

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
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
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
