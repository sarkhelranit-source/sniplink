import { useEffect, useRef, useState } from 'react'
import { Icon } from '../components/Icons'
import { Qr } from '../components/Qr'
import { shortUrlFor, withoutProtocol } from '../lib/links'
import './Story.css'

const STEPS = [
  ['Cut it', 'Paste any address and snip. You get a six-character ending, and the rest falls away.'],
  ['Name it', 'Swap the random ending for your own: a menu, a CV, an event. Anything from 3 to 30 characters.'],
  ['Set its terms', 'Let it stop working on a date you choose, or ask visitors for a password first.'],
  ['Put it anywhere', 'Every link comes with a QR code you can download as a PNG for print or slides.'],
  ['Find it later', 'Your links stay in one list. Search them, filter by tag, copy one or delete it.'],
]

/**
 * One strip, five stages. The stage stays pinned while the steps scroll past and
 * each step sets `data-step`; everything the strip does is a CSS transition from there.
 */
export function Story({ sampleCode, sampleUrl, visitorUrl }) {
  const [step, setStep] = useState(-1)
  const list = useRef(null)
  const leadIn = useRef(null)
  const long = withoutProtocol(visitorUrl || sampleUrl)
  const alias = visitorUrl ? 'your-name' : 'spring-menu'
  const host = withoutProtocol(shortUrlFor(''))

  useEffect(() => {
    // A thin band across the lower part of the screen: a step is current once it reaches it.
    // The lead-in covers everything above the steps, where the strip is still whole.
    const targets = [leadIn.current, ...list.current.children]
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setStep(targets.indexOf(entry.target) - 1)
    }, { rootMargin: '-64% 0px -35% 0px' })
    targets.forEach((target) => observer.observe(target))
    return () => observer.disconnect()
  }, [])

  return (
    <section className="story container" id="story" aria-labelledby="story-title">
      <h2 id="story-title">Follow one link</h2>
      <div className="story__cols">
        <span className="story__lead-in" ref={leadIn} aria-hidden="true" />
        <div className="story__stage mat" data-step={step} aria-hidden="true">
          <div className="story__scene">
            <div className="story__offcut">{long.slice(26) || long}</div>
            <div className="story__paper">
              <div className="story__window">
                <div className="story__lines">
                  <p>{long.slice(0, 26)}</p>
                  <p>{host}{sampleCode}</p>
                  <p>{host}<b>{alias}</b></p>
                </div>
              </div>
              <div className="story__terms">
                <p><Icon name="clock" /> Expires in 30 days</p>
                <p><Icon name="lock" /> Asks for a password</p>
              </div>
              <div className="story__qr">{step >= 1 && <Qr value={window.location.origin} size={136} />}</div>
            </div>
            <div className="story__rows"><p>{host}resume</p><p>{host}team-lunch</p></div>
          </div>
        </div>
        <ol className="story__steps" ref={list}>
          {STEPS.map(([title, text], i) => (
            <li key={title} data-current={step === i || undefined}>
              <div><h3>{title}</h3><p>{text}</p></div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
