import { lazy, Suspense, useState } from 'react'
import { signOut, useSession } from './lib/session'
import { Landing } from './views/Landing'

const loadWorkspace = () => import('./Workspace')
const Workspace = lazy(loadWorkspace)

export default function App() {
  const { status, user } = useSession()
  // A URL snipped on the landing page, carried through sign-in to Create.
  const [pendingUrl, setPendingUrl] = useState('')

  if (status === 'loading') return null
  if (status === 'out') {
    return <Landing pendingUrl={pendingUrl} onPendingUrl={setPendingUrl} onAuthOpen={loadWorkspace} />
  }
  return (
    <Suspense fallback={null}>
      <Workspace user={user} initialUrl={pendingUrl} signOut={() => { setPendingUrl(''); signOut() }} />
    </Suspense>
  )
}
