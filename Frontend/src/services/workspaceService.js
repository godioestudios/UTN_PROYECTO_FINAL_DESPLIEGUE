import { apiRequest } from './apiClient'

export async function getAllWorkspaces() {
  return apiRequest('/api/workspaces', { auth: true })
}

export async function getWorkspaceById(workspace_id) {
  return apiRequest(`/api/workspaces/${workspace_id}`, { auth: true })
}

export async function createWorkspace(name, description) {
  return apiRequest('/api/workspaces', {
    method: 'POST',
    auth: true,
    body: { name, description }
  })
}

export async function updateWorkspace(workspace_id, name, description) {
  return apiRequest(`/api/workspaces/${workspace_id}`, {
    method: 'PUT',
    auth: true,
    body: { name, description }
  })
}

export async function deleteWorkspace(workspace_id) {
  return apiRequest(`/api/workspaces/${workspace_id}`, {
    method: 'DELETE',
    auth: true
  })
}
