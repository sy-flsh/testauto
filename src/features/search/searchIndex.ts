import { qualityActions } from '../../data/mockData'
import type { Defect } from '../defects/types'
import type { Project } from '../projects/types'
import type { TestCase } from '../test-cases/types'
import type { TestRun } from '../test-runs/types'

export type SearchResult = {
  id: string
  type: 'Project' | 'Test Case' | 'Test Run' | 'Defect' | 'QA Action'
  title: string
  description?: string
  workspaceId: string
  projectId?: string
  href: string
}

export function searchWorkspace(
  workspaceId: string,
  query: string,
  testCases: TestCase[],
  projects: Project[],
  testRuns: TestRun[],
  defects: Defect[],
): SearchResult[] {
  const normalized = query.trim().toLowerCase()
  const workspaceProjects = projects.filter((project) => project.workspaceId === workspaceId)
  const projectIds = workspaceProjects.map((project) => project.id)

  const rows: SearchResult[] = [
    ...workspaceProjects.map((project) => ({
      id: project.id,
      type: 'Project' as const,
      title: project.name,
      description: project.description,
      workspaceId,
      projectId: project.id,
      href: `/w/${workspaceId}/projects`,
    })),
    ...testCases
      .filter((item) => projectIds.includes(item.projectId))
      .map((item) => ({
        id: item.id,
        type: 'Test Case' as const,
        title: item.title,
        description: item.description,
        workspaceId,
        projectId: item.projectId,
        href: `/w/${workspaceId}/projects/${item.projectId}/test-cases/${item.id}`,
      })),
    ...testRuns
      .filter((item) => projectIds.includes(item.projectId))
      .map((item) => ({
        id: item.id,
        type: 'Test Run' as const,
        title: item.name,
        description: item.status,
        workspaceId,
        projectId: item.projectId,
        href: `/w/${workspaceId}/projects/${item.projectId}/test-runs/${item.id}`,
      })),
    ...defects
      .filter((item) => projectIds.includes(item.projectId))
      .map((item) => ({
        id: item.id,
        type: 'Defect' as const,
        title: item.title,
        description: item.description,
        workspaceId,
        projectId: item.projectId,
        href: `/w/${workspaceId}/projects/${item.projectId}/defects/${item.id}`,
      })),
    ...qualityActions
      .filter((item) => projectIds.includes(item.projectId))
      .map((item) => ({
        id: item.id,
        type: 'QA Action' as const,
        title: item.title,
        description: item.description,
        workspaceId,
        projectId: item.projectId,
        href: `/w/${workspaceId}/projects/${item.projectId}/command-center`,
      })),
  ]

  if (!normalized) return rows

  return rows.filter((row) =>
    [row.id, row.title, row.description, row.type]
      .filter(Boolean)
      .join(' ')
      .toLowerCase()
      .includes(normalized),
  )
}
