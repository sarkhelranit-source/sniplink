import { useLayoutEffect, useRef } from 'react'
import { withoutProtocol } from '../lib/links'
import { reducedMotion } from '../lib/motion'
import './Strip.css'

/** The strip just after the cut: the short link stays, the rest of the long one falls off the mat.
 *  Raise `flash` to blink the strip, as when it is copied. */
export function CutStrip({ shortUrl, originalUrl, live = true, flash = 0 }) {
  const offcut = useRef(null)
  const keep = useRef(null)
  const short = withoutProtocol(shortUrl)
  const long = withoutProtocol(originalUrl)

  useLayoutEffect(() => {
    if (reducedMotion()) return
    const drop = offcut.current.animate(
      [
        { opacity: 1, transform: 'none', easing: 'cubic-bezier(.2,.8,.3,1)' },
        { opacity: 1, transform: 'translate(14px, 0) rotate(1.5deg)', offset: 0.3, easing: 'cubic-bezier(.6,0,.9,.5)' },
        { opacity: 0, transform: 'translate(40px, 150px) rotate(14deg)' },
      ],
      { duration: 850 },
    )
    const settle = keep.current.animate(
      [{ transform: 'none' }, { transform: 'translateX(-5px)', offset: 0.35 }, { transform: 'none' }],
      { duration: 420, easing: 'ease-out' },
    )
    return () => { drop.cancel(); settle.cancel() }
  }, [])

  return (
    <div className="cut">
      <div className="cut__keep" ref={keep}>
        {live
          ? <a href={shortUrl} target="_blank" rel="noopener noreferrer" id="short-url-output">{short}</a>
          : <span>{short}</span>}
        {flash > 0 && <i key={flash} className="cut__flash" aria-hidden="true" />}
      </div>
      <div className="cut__off" ref={offcut} aria-hidden="true">{long.slice(short.length) || long}</div>
    </div>
  )
}
