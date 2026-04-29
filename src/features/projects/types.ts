export type ProjectStatus = 'active' | 'archived'

export type Project = {
  id: string
  workspaceId: string
  name: string
  key: string
  description?: string
  status: ProjectStatus
  createdAt: string
}
