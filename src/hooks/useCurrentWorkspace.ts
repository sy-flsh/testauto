import { useParams } from 'react-router-dom'
import { useAppStore } from '../app/store'
import { workspaces } from '../data/mockData'

export function useCurrentWorkspace() {
  const { workspaceId } = useParams()
  const storeWorkspaceId = useAppStore((state) => state.currentWorkspaceId)
  const id = workspaceId ?? storeWorkspaceId
  return workspaces.find((workspace) => workspace.id === id) ?? workspaces[0]
}
