import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Icon } from '../components/Icons'
import { LinkTag } from '../components/LinkTag'
import { deleteLink, listLinks } from '../lib/api'
import './Links.css'

const QrDialog = lazy(() => import('../components/QrDialog'))

const SORTS = {
  newest: ['Newest first', (a, b) => new Date(b.createdAt) - new Date(a.createdAt)],
  oldest: ['Oldest first', (a, b) => new Date(a.createdAt) - new Date(b.createdAt)],
  name: ['Short link, A to Z', (a, b) => a.shortcode.localeCompare(b.shortcode)],
}

export function Links({ onDeleted }) {
  const [links, setLinks] = useState([])
  const [status, setStatus] = useState('loading')
  const [attempt, setAttempt] = useState(0)
  const [now] = useState(() => Date.now())

  const [query, setQuery] = useState('')
  const [tag, setTag] = useState('')
  const [sort, setSort] = useState('newest')
  const [qrCode, setQrCode] = useState('')
  const [deleting, setDeleting] = useState('')
  const [removing, setRemoving] = useState('')
  const title = useRef(null)

  useEffect(() => {
    let current = true
    listLinks().then(
      (data) => { if (current) { setLinks(data); setStatus('ready') } },
      () => { if (current) setStatus('error') },
    )
    return () => { current = false }
  }, [attempt])

  const handleDelete = async () => {
    await deleteLink(deleting)
    onDeleted(deleting)
    // Two quick deletes: the first row goes at once rather than being left behind.
    setLinks((prev) => prev.filter((l) => l.shortcode !== removing))
    setRemoving(deleting)
    setDeleting('')
  }

  const handleRemoved = () => {
    setLinks((prev) => prev.filter((l) => l.shortcode !== removing))
    setRemoving('')
    // The delete button that had focus is gone, so give keyboard users somewhere to continue from.
    title.current?.focus({ preventScroll: true })
  }

  const allTags = [...new Set(links.flatMap((l) => l.tags || []))].sort((a, b) => a.localeCompare(b))
  // Deleting the last link with a tag would otherwise leave an invisible filter on.
  const activeTag = allTags.includes(tag) ? tag : ''
  const needle = query.trim().toLowerCase()
  const visible = links
    .filter((l) => !activeTag || l.tags?.includes(activeTag))
    .filter((l) => !needle || [l.shortcode, l.originalUrl, ...(l.tags || [])].some((s) => s?.toLowerCase().includes(needle)))
    .sort(SORTS[sort][1])

  return (
    <>
      <h1 className="view-title" ref={title} tabIndex={-1}>Your links</h1>

      {status === 'loading' && (
        <div className="tag-list" role="status">
          <span className="sr-only">Loading your links</span>
          {[0, 1, 2].map((i) => <div key={i} className="tag tag--blank" />)}
        </div>
      )}

      {status === 'error' && (
        <div className="empty" role="alert">
          <h2>Your links didn’t load</h2>
          <p>They’re still saved. Check your connection and try again.</p>
          <button type="button" className="btn btn--primary" onClick={() => { setStatus('loading'); setAttempt(attempt + 1) }}>Try again</button>
        </div>
      )}

      {status === 'ready' && links.length === 0 && (
        <div className="empty">
          <h2>No links yet</h2>
          <p>Links you cut are kept here, ready to copy or turn into a QR code.</p>
          <a className="btn btn--primary" href="#/create">Cut your first link</a>
        </div>
      )}

      {status === 'ready' && links.length > 0 && (
        <>
          <div className="finder">
            <div className="finder__search">
              <Icon name="search" />
              <input type="search" aria-label="Search links" placeholder="Search by link, address or tag" value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <select aria-label="Sort links" value={sort} onChange={(e) => setSort(e.target.value)}>
              {Object.entries(SORTS).map(([value, [label]]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          {allTags.length > 0 && (
            <div className="chips finder__tags" role="group" aria-label="Filter by tag">
              <button type="button" className="chip" aria-pressed={!activeTag} onClick={() => setTag('')}>All</button>
              {allTags.map((t) => (
                <button key={t} type="button" className="chip" aria-pressed={activeTag === t} onClick={() => setTag(activeTag === t ? '' : t)}>{t}</button>
              ))}
            </div>
          )}
          <p className="finder__count" role="status">
            {visible.length === links.length ? `${links.length} ${links.length === 1 ? 'link' : 'links'}` : `${visible.length} of ${links.length} links`}
          </p>

          {visible.length > 0 ? (
            <ul className="tag-list">
              {visible.map((l) => (
                <LinkTag key={l.shortcode} link={l} now={now} onTag={setTag} removing={removing === l.shortcode} onRemoved={handleRemoved} onQr={() => setQrCode(l.shortcode)} onDelete={() => setDeleting(l.shortcode)} />
              ))}
            </ul>
          ) : (
            <div className="empty">
              <h2>Nothing matches</h2>
              <p>Try a shorter search or a different tag.</p>
              <button type="button" className="btn" onClick={() => { setQuery(''); setTag('') }}>Clear search and tag</button>
            </div>
          )}
        </>
      )}

      {qrCode && <Suspense fallback={null}><QrDialog shortcode={qrCode} onClose={() => setQrCode('')} /></Suspense>}
      {deleting && (
        <ConfirmDialog title="Delete this link?" confirmLabel="Delete link" busyLabel="Deleting…" onConfirm={handleDelete} onClose={() => setDeleting('')}>
          <p><strong className="mono">/{deleting}</strong> will stop working for everyone who has it. This can’t be undone.</p>
        </ConfirmDialog>
      )}
    </>
  )
}
