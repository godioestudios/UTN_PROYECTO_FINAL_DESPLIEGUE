import { apiRequest } from './apiClient'

export async function getChannelMessages(workspace_id, channel_id) {
  return apiRequest(`/api/workspaces/${workspace_id}/channels/${channel_id}/messages`, { auth: true })
}

export async function createChannelMessage(workspace_id, channel_id, contenido) {
  return apiRequest(`/api/workspaces/${workspace_id}/channels/${channel_id}/messages`, {
    method: 'POST',
    auth: true,
    body: { contenido }
  })
}
