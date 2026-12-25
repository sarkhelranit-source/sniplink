import { useLayoutEffect, useRef } from 'react'
import { CopyButton } from './CopyButton'
import { Icon } from './Icons'
import { ShareButton } from './ShareButton'
import { formatDate, shortUrlFor, withoutProtocol } from '../lib/links'
import { reducedMotion } from '../lib/motion'
import './LinkTag.css'

/** The stub tears off, the tag drops, then the row closes up. */
function tearOff(row) {
  const [main, stub] = row.firstElementChild.children
  const ease = { easing: 'cubic-bezier(.5,0,.9,.6)', fill: 'forwards' }
  stub.animate({ transform: 'translate(28px, 46px) rotate(9deg)', opacity: 0 }, { duration: 240, ...ease })
  main.animate({ transform: 'translateY(34px) rotate(-2deg)', opacity: 0 }, { duration: 240, delay: 70, ...ease })
  return row.animate(
    [{ height: `${row.offsetHeight}px` }, { height: '0px' }],
    { duration: 200, delay: 220, easing: 'ease-out', fill: 'forwards' },
  )
}

/** A saved link as a punched tag with a tear-off stub of actions. */
export function LinkTag({ link, now, removing, onRemoved, onQr, onDelete, onTag }) {
  const row = useRef(null)
  const url = shortUrlFor(link.shortcode)
  const expired = link.expiresAt && new Date(link.expiresAt).getTime() < now

  useLayoutEffect(() => {
    if (!removing) return
    if (reducedMotion()) return onRemoved()
    let current = true
    tearOff(row.current).finished.then(() => { if (current) onRemoved() }, () => {})
    return () => { current = false }
    // onRemoved is a fresh function each render; restarting the tear for it would be wrong.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [removing])

  return (
    <li className="tag-row" ref={row} inert={removing}>
      <div className={`tag ${expired ? 'tag--expired' : ''}`}>
        <div className="tag__main">
          <a className="tag__short" href={url} target="_blank" rel="noopener noreferrer">/{link.shortcode}</a>
          <p className="tag__long" title={link.originalUrl}>{withoutProtocol(link.originalUrl)}</p>
          <div className="tag__meta">
            {link.createdAt && <span>{formatDate(link.createdAt)}</span>}
            {link.expiresAt && (
              <span className="tag__expiry">
                <Icon name="clock" size={14} /> {expired ? 'Expired' : 'Expires'} {formatDate(link.expiresAt)}
              </span>
            )}
            {link.tags?.map((t, i) => (
              <button key={i} type="button" className="chip" onClick={() => onTag(t)} aria-label={`Show links tagged ${t}`}>{t}</button>
            ))}
          </div>
        </div>
        <div className="tag__stub">
          <CopyButton text={url} className="btn btn--small" />
          <ShareButton url={url} label={`Share ${link.shortcode}`} />
          <button type="button" className="icon-btn" onClick={onQr} aria-label={`QR code for ${link.shortcode}`} title="QR code"><Icon name="qr" /></button>
          <button type="button" className="icon-btn icon-btn--danger" onClick={onDelete} aria-label={`Delete ${link.shortcode}`} title="Delete"><Icon name="trash" /></button>
        </div>
      </div>
    </li>
  )
}
