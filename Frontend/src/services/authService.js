import { apiRequest } from './apiClient'

const MAX_SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000

/* Lee el payload de un JWT sin verificar la firma */
export function decodeJwtPayload(token) {
  if (!token || typeof token !== 'string') return null
  try {
    const parts = token.split('.')
    if (parts.length !== 3) return null
    const payload_base64 = parts[1]
    const normalized = payload_base64.replace(/-/g, '+').replace(/_/g, '/')
    const padded = normalized + '='.repeat((4 - normalized.length % 4) % 4)
    return JSON.parse(atob(padded))
  } catch {
    return null
  }
}

export function getSessionRemainingMs(token = localStorage.getItem('auth_token')) {
  const payload = decodeJwtPayload(token)
  if (!payload || !payload.id || typeof payload.exp !== 'number') return 0

  const exp_ms = payload.exp * 1000
  const max_iat_ms = typeof payload.iat === 'number'
    ? payload.iat * 1000 + MAX_SESSION_DURATION_MS
    : exp_ms

  const effective_expiry_ms = Math.min(exp_ms, max_iat_ms)
  return Math.max(0, effective_expiry_ms - Date.now())
}

export function isSessionValid(token = localStorage.getItem('auth_token')) {
  return getSessionRemainingMs(token) > 0
}

export function logout() {
  localStorage.removeItem('auth_token')
}

/* Lee el payload del JWT guardado en localStorage sin verificar la firma */
export function getCurrentUser() {
  const auth_token = localStorage.getItem('auth_token')
  if (!isSessionValid(auth_token)) return null

  const payload = decodeJwtPayload(auth_token)
  if (!payload) return null

  return {
    id: payload.id,
    name: payload.name,
    email: payload.email
  }
}

export async function login(email, password, invitation_token) {
  return apiRequest('/api/auth/login', {
    method: 'POST',
    body: {
      email,
      password,
      invitation_token
    }
  })
}

export async function register(username, email, password, invitation_token) {
  return apiRequest('/api/auth/register', {
    method: 'POST',
    body: {
      username,
      email,
      password,
      invitation_token
    }
  })
}

export async function resendEmailVerification(email) {
  return apiRequest('/api/auth/verify-email/' + encodeURIComponent(email) + '/resend')
}

export async function verifyEmail(verification_token) {
  return apiRequest('/api/auth/verify-email?verification_token=' + encodeURIComponent(verification_token))
}

export async function forgotPassword(email) {
  return apiRequest('/api/auth/forgot-password', {
    method: 'POST',
    body: { email }
  })
}

export async function resetPassword(reset_token, password) {
  return apiRequest('/api/auth/reset-password', {
    method: 'POST',
    body: {
      reset_token,
      password
    }
  })
}
