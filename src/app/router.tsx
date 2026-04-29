import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from '../layouts/AppLayout'
import { CommandCenterPage } from '../pages/CommandCenterPage'
import { DashboardPage } from '../pages/DashboardPage'
import { DefectDetailPage } from '../pages/DefectDetailPage'
import { DefectsPage } from '../pages/DefectsPage'
import { ProjectsPage } from '../pages/ProjectsPage'
import { SearchPage } from '../pages/SearchPage'
import { TestCaseDetailPage } from '../pages/TestCaseDetailPage'
import { TestCasesPage } from '../pages/TestCasesPage'
import { TestRunDetailPage } from '../pages/TestRunDetailPage'
import { TestRunsPage } from '../pages/TestRunsPage'
import { WorkspaceSelectPage } from '../pages/WorkspaceSelectPage'

export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/workspaces" replace />} />
      <Route path="/workspaces" element={<WorkspaceSelectPage />} />
      <Route path="/w/:workspaceId" element={<AppLayout />}>
        <Route index element={<Navigate to="command-center" replace />} />
        <Route path="command-center" element={<CommandCenterPage />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="search" element={<SearchPage />} />
        <Route path="projects/:projectId/dashboard" element={<DashboardPage />} />
        <Route path="projects/:projectId/command-center" element={<CommandCenterPage />} />
        <Route path="projects/:projectId/test-cases" element={<TestCasesPage />} />
        <Route path="projects/:projectId/test-cases/:caseId" element={<TestCaseDetailPage />} />
        <Route path="projects/:projectId/test-runs" element={<TestRunsPage />} />
        <Route path="projects/:projectId/test-runs/:runId" element={<TestRunDetailPage />} />
        <Route path="projects/:projectId/defects" element={<DefectsPage />} />
        <Route path="projects/:projectId/defects/:defectId" element={<DefectDetailPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/workspaces" replace />} />
    </Routes>
  )
}
