import { useSyncExternalStore } from 'react'
import { getCurrentUser, signOut as cognitoSignOut } from 'aws-amplify/auth'
import { Hub } from 'aws-amplify/utils'

let session = { status: 'loading', user: null }
const listeners = new Set()

function set(status, user = null) {
  session = { status, user }
  listeners.forEach((notify) => notify())
}

const refresh = () => getCurrentUser().then((user) => set('in', user), () => set('out'))

/** Call once, after Amplify.configure. */
export function startSession() {
  Hub.listen('auth', ({ payload }) => {
    if (payload.event === 'signedIn') refresh()
    if (payload.event === 'signedOut') set('out')
    // An expired or revoked session. Being offline is not a reason to sign anyone out.
    if (payload.event === 'tokenRefresh_failure' && payload.data?.error?.name !== 'NetworkError') set('out')
  })
  // Signing in or out in another tab. The key is null when all storage is cleared.
  window.addEventListener('storage', ({ key, newValue }) => {
    if (key !== null && !key.endsWith('.LastAuthUser')) return
    if (newValue) refresh()
    else set('out')
  })
  refresh()
}

export async function signOut() {
  try {
    await cognitoSignOut()
  } finally {
    set('out')
  }
}

const subscribe = (notify) => {
  listeners.add(notify)
  return () => listeners.delete(notify)
}

export const useSession = () => useSyncExternalStore(subscribe, () => session)
