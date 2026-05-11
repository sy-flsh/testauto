import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../layouts/AppLayout'
import { CommandCenterPage } from '../pages/CommandCenterPage'
import { DashboardPage } from '../pages/DashboardPage'
import { DefectDetailPage } from '../pages/DefectDetailPage'
import { DefectsPage } from '../pages/DefectsPage'
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage'
import { LoginPage } from '../pages/LoginPage'
import { ProjectsPage } from '../pages/ProjectsPage'
import { SearchPage } from '../pages/SearchPage'
import { SettingsPage } from '../pages/SettingsPage'
import { TestCaseDetailPage } from '../pages/TestCaseDetailPage'
import { TestCaseGeneratorPage } from '../pages/TestCaseGeneratorPage'
import { TestCasesPage } from '../pages/TestCasesPage'
import { TestRunDetailPage } from '../pages/TestRunDetailPage'
import { TestRunEditPage } from '../pages/TestRunEditPage'
import { TestRunsPage } from '../pages/TestRunsPage'
import { WorkspaceSelectPage } from '../pages/WorkspaceSelectPage'
import { ProtectedRoute } from '../features/auth/ProtectedRoute'

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/workspaces" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route
        path="/workspaces"
        element={
          <ProtectedRoute>
            <WorkspaceSelectPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/w/:workspaceId"
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="command-center" replace />} />
        <Route path="command-center" element={<CommandCenterPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="projects/:projectId/dashboard" element={<DashboardPage />} />
        <Route path="projects/:projectId/command-center" element={<CommandCenterPage />} />
        <Route path="projects/:projectId/test-cases" element={<TestCasesPage />} />
        <Route path="projects/:projectId/test-cases/generator" element={<TestCaseGeneratorPage />} />
        <Route path="projects/:projectId/test-cases/:caseId" element={<TestCaseDetailPage />} />
        <Route path="projects/:projectId/test-runs" element={<TestRunsPage />} />
        <Route path="projects/:projectId/test-runs/:runId" element={<TestRunDetailPage />} />
        <Route path="projects/:projectId/test-runs/:runId/edit" element={<TestRunEditPage />} />
        <Route path="projects/:projectId/defects" element={<DefectsPage />} />
        <Route path="projects/:projectId/defects/:defectId" element={<DefectDetailPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/workspaces" replace />} />
    </Routes>
  )
}
