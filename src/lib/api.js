import { fetchAuthSession } from 'aws-amplify/auth'

// API Gateway Invoke URL from environment variables
const API_URL = import.meta.env.VITE_API_URL || ''

async function authedFetch(path, { headers, ...options } = {}) {
  const { tokens } = await fetchAuthSession()
  const token = tokens?.idToken?.toString() || tokens?.accessToken?.toString()
  return fetch(`${API_URL}${path}`, {
    ...options,
    headers: { ...headers, Authorization: `Bearer ${token}` },
  })
}

export async function createLink(payload) {
  const res = await authedFetch('/shorten', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.message || `Server responded with ${res.status}`)
  }
  return res.json()
}

export async function listLinks() {
  const res = await authedFetch('/my-urls')
  if (!res.ok) throw new Error('Failed to fetch URLs from server')
  return res.json()
}

export async function deleteLink(shortcode) {
  const res = await authedFetch(`/my-urls/${shortcode}`, { method: 'DELETE' })
  if (!res.ok) {
    const data = await res.json().catch(() => ({}))
    throw new Error(data.message || 'Failed to delete URL')
  }
}
