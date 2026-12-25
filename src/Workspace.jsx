import { useEffect, useState } from 'react'
import { Icon, Logo } from './components/Icons'
import { ThemeToggle } from './components/ThemeToggle'
import { useSlidingMarker } from './lib/motion'
import { Account } from './views/Account'
import { Create } from './views/Create'
import { Links } from './views/Links'
import './Workspace.css'

const VIEWS = [['create', 'Create', 'strip'], ['links', 'Links', 'tag'], ['account', 'Account', 'user']]
const indexOf = (view) => VIEWS.findIndex(([id]) => id === view)

// Hashes, not paths: CloudFront treats any other path as a shortcode to redirect.
const currentView = () => {
  const name = window.location.hash.replace('#/', '')
  return indexOf(name) >= 0 ? name : 'create'
}

export default function Workspace({ user, signOut, initialUrl }) {
  // `from` is where the new view slides in from: 1 is the right, -1 the left.
  const [{ view, from }, setPlace] = useState(() => ({ view: currentView(), from: 0 }))
  const [history, setHistory] = useState([])
  const [navRef, markerRef] = useSlidingMarker('[aria-current]', view)
  const email = user?.signInDetails?.loginId || 'User'

  useEffect(() => {
    const follow = () => {
      const next = currentView()
      setPlace((prev) => (prev.view === next ? prev : { view: next, from: Math.sign(indexOf(next) - indexOf(prev.view)) }))
    }
    window.addEventListener('hashchange', follow)
    return () => window.removeEventListener('hashchange', follow)
  }, [])

  useEffect(() => { window.scrollTo(0, 0) }, [view])

  return (
    <div className="workspace">
      <header className="topbar">
        <div className="container topbar__inner">
          <a href="#/create" className="topbar__home"><Logo /></a>
          <nav className="views" aria-label="Main" ref={navRef}>
            <span className="views__marker" ref={markerRef} aria-hidden="true" />
            {VIEWS.map(([id, label, icon]) => (
              <a key={id} href={`#/${id}`} aria-current={view === id ? 'page' : undefined}>
                <Icon name={icon} /> {label}
              </a>
            ))}
          </nav>
          <div className="topbar__end">
            <ThemeToggle />
            <button type="button" className="btn" onClick={signOut} title={`Signed in as ${email}`}>Sign out</button>
          </div>
        </div>
      </header>
      <main className="container workspace__main" style={{ '--from': from }}>
        {/* Stays mounted so a half-typed link survives a look at the other views. */}
        <div className="view" hidden={view !== 'create'}>
          <Create
            initialUrl={initialUrl} history={history}
            onCreated={(link) => setHistory((prev) => [link, ...prev.slice(0, 4)])}
          />
        </div>
        {view === 'links' && (
          <div className="view"><Links onDeleted={(code) => setHistory((prev) => prev.filter((l) => l.shortcode !== code))} /></div>
        )}
        {view === 'account' && <div className="view"><Account email={email} signOut={signOut} /></div>}
      </main>
    </div>
  )
}

