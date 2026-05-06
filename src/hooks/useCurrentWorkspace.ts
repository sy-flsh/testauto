import { useParams } from 'react-router-dom'
import { useDataStore } from '../app/dataStore'
import { useAppStore } from '../app/store'

export function useCurrentWorkspace() {
  const { workspaceId } = useParams()
  const workspaces = useDataStore((state) => state.workspaces)
  const storeWorkspaceId = useAppStore((state) => state.currentWorkspaceId)
  const id = workspaceId ?? storeWorkspaceId
  return workspaces.find((workspace) => workspace.id === id) ?? workspaces[0]
}
