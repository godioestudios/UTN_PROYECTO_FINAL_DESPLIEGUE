const API_URL = import.meta.env.VITE_APP_URL_BACKEND

export async function getWorkspaceMembers(workspace_id){
    const auth_token = localStorage.getItem('auth_token')
    const response_http = await fetch(
            API_URL + `/api/workspaces/${workspace_id}/members`,
            {
                method: 'GET',
                headers: {
                    'Authorization': `bearer ${auth_token}`
                }
            }
        )
    const response_body = await response_http.json()

    if(!response_body.ok){
        throw new Error(response_body.message)
    }

    return response_body
}

export async function createWorkspaceMember(workspace_id, email, rol){
    const auth_token = localStorage.getItem('auth_token')
    const response_http = await fetch(
            API_URL + `/api/workspaces/${workspace_id}/members`,
            {
                method: 'POST',
                headers: {
                    'Authorization': `bearer ${auth_token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, rol })
            }
        )
    const response_body = await response_http.json()

    if(!response_body.ok){
        throw new Error(response_body.message)
    }

    return response_body
}

export async function inviteWorkspaceMember(workspace_id, email, rol){
    const auth_token = localStorage.getItem('auth_token')
    const response_http = await fetch(
            API_URL + `/api/workspaces/${workspace_id}/members/invite`,
            {
                method: 'POST',
                headers: {
                    'Authorization': `bearer ${auth_token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, rol })
            }
        )
    const response_body = await response_http.json()

    if(!response_body.ok){
        throw new Error(response_body.message)
    }

    return response_body
}

export async function removeWorkspaceMember(workspace_id, member_id){
    const auth_token = localStorage.getItem('auth_token')
    const response_http = await fetch(
            API_URL + `/api/workspaces/${workspace_id}/members/${member_id}`,
            {
                method: 'DELETE',
                headers: {
                    'Authorization': `bearer ${auth_token}`
                }
            }
        )
    const response_body = await response_http.json()

    if(!response_body.ok){
        throw new Error(response_body.message)
    }

    return response_body
}

