import { useEffect } from 'react'
import useRequest from './useRequest'
import { getWorkspaceMembers } from '../services/memberService'

function useMembers(workspace_id) {
  const {
    loading: members_loading,
    response: members_response,
    error: members_error,
    sendRequest
  } = useRequest()

  function reloadMembers() {
    sendRequest(() => getWorkspaceMembers(workspace_id))
  }

  useEffect(() => {
    reloadMembers()
  }, [workspace_id])

  return {
    members_loading,
    members_response,
    members_error,
    reloadMembers
  }
}

export default useMembers
