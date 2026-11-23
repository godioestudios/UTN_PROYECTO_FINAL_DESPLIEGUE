import { useEffect } from 'react'
import useRequest from './useRequest'
import { getWorkspaceById } from '../services/workspaceService'

function useWorkspace(workspace_id) {
  const {
    loading: workspace_loading,
    response: workspace_response,
    error: workspace_error,
    sendRequest
  } = useRequest()

  function reloadWorkspace() {
    sendRequest(() => getWorkspaceById(workspace_id))
  }

  useEffect(() => {
    reloadWorkspace()
  }, [workspace_id])

  return {
    workspace_loading,
    workspace_response,
    workspace_error,
    reloadWorkspace
  }
}

export default useWorkspace
