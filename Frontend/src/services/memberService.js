import { apiRequest } from './apiClient'

export async function getWorkspaceMembers(workspace_id) {
  return apiRequest(`/api/workspaces/${workspace_id}/members`, { auth: true })
}

export async function createWorkspaceMember(workspace_id, email, rol) {
  return apiRequest(`/api/workspaces/${workspace_id}/members`, {
    method: 'POST',
    auth: true,
    body: { email, rol }
  })
}

export async function inviteWorkspaceMember(workspace_id, email, rol) {
  return apiRequest(`/api/workspaces/${workspace_id}/members/invite`, {
    method: 'POST',
    auth: true,
    body: { email, rol }
  })
}

export async function removeWorkspaceMember(workspace_id, member_id) {
  return apiRequest(`/api/workspaces/${workspace_id}/members/${member_id}`, {
    method: 'DELETE',
    auth: true
  })
}
