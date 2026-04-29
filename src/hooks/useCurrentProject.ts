import { useParams } from 'react-router-dom'
import { useAppStore } from '../app/store'
import { projects } from '../data/mockData'
import { useCurrentWorkspace } from './useCurrentWorkspace'

export function useCurrentProject() {
  const { projectId } = useParams()
  const workspace = useCurrentWorkspace()
  const storeProjectId = useAppStore((state) => state.currentProjectId)
  const workspaceProjects = projects.filter(
    (project) => project.workspaceId === workspace.id,
  )
  return (
    workspaceProjects.find((project) => project.id === (projectId ?? storeProjectId)) ??
    workspaceProjects[0]
  )
}
