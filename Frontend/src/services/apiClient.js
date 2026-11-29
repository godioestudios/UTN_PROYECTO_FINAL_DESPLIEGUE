const API_URL = import.meta.env.VITE_APP_URL_BACKEND || ''

export async function apiRequest(path, { method = 'GET', body, auth = false } = {}) {
  if (!API_URL) {
    throw new Error('VITE_APP_URL_BACKEND no esta configurada')
  }

  const headers = {}
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  if (auth) {
    const auth_token = localStorage.getItem('auth_token')
    headers['Authorization'] = `bearer ${auth_token}`
  }

  const response_http = await fetch(API_URL + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  })

  let response_body = null
  try {
    response_body = await response_http.json()
  } catch {
    throw new Error(`Error del servidor (${response_http.status})`)
  }

  if (auth && response_http.status === 401) {
    localStorage.removeItem('auth_token')
    window.location.replace('/login')
    throw new Error(response_body?.message || 'Tu sesion expiro, volve a iniciar sesion')
  }

  if (!response_http.ok || !response_body?.ok) {
    throw new Error(response_body?.message || `Error del servidor (${response_http.status})`)
  }

  return response_body
}
