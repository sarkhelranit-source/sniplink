import { lazy, Suspense, useRef, useState } from 'react'
import { CutStrip } from '../components/CutStrip'
import { Icon, Logo, SnipIcon } from '../components/Icons'
import { Notice } from '../components/Notice'
import { Qr } from '../components/Qr'
import { RollingNumber } from '../components/RollingNumber'
import { Segments } from '../components/Segments'
import { Strip } from '../components/Strip'
import { ThemeToggle } from '../components/ThemeToggle'
import { cutFeedback, primeSound } from '../lib/feedback'
import { shortUrlFor, withoutProtocol } from '../lib/links'
import { reducedMotion } from '../lib/motion'
import { validateUrl } from '../lib/validateUrl'
import { Story } from './Story'
import './Landing.css'

const loadAuthDialog = () => import('../AuthDialog')
const AuthDialog = lazy(loadAuthDialog)

const SAMPLE_CODE = 'k3Xa9f'

const SAMPLE_URL = 'https://cafe.example.com/menus/2026/spring/dinner-menu-final-v3.pdf?utm_source=poster&utm_medium=print&utm_campaign=april'

const EXAMPLES = [
  ['Map', 'https://maps.example.com/directions/central-station/to/riverside-park?mode=walking&avoid=stairs&depart=2026-05-14T09:30&units=metric&lang=en'],
  ['Shop', 'https://shop.example.com/collections/outdoor/products/canvas-field-jacket-olive?variant=40213377&size=medium&utm_source=newsletter&utm_medium=email&utm_campaign=spring-restock'],
  ['Shared file', 'https://files.example.com/shared/team-drive/2026/planning/quarterly-review-final-v3.pdf?token=9f8b2c71d4e6&view=comments&page=12'],
]

const QUESTIONS = [
  ['Do I need an account?', 'You need one to make a link live, so that only you can manage it. Anyone can open your links without one.'],
  ['What happens when a link expires?', 'Visitors see a page saying the link has expired, and they are not sent on.'],
  ['I forgot a link’s password. Can I look it up?', 'No. Only a scrambled version is stored, so nobody can read it back. Cut a new link and set a new password.'],
  ['Can I change where a link goes?', 'Not directly. Delete it and cut a new one. If you used your own ending, you can use it again once the old link is deleted.'],
  ['What can I use as my own ending?', 'Between 3 and 30 letters, numbers, dashes or underscores, as long as nobody else has taken it.'],
]

/** The opening demonstration: a sample link crossed by the blade, cut, and cleared away. */
function OpeningCut({ onDone }) {
  const sample = withoutProtocol(SAMPLE_URL)
  return (
    <span className="opening" aria-hidden="true" onAnimationEnd={(e) => { if (e.target === e.currentTarget) onDone() }}>
      <span className="opening__keep">{sample.slice(0, 18)}</span>
      <span className="opening__off">{sample.slice(18)}</span>
      <span className="opening__blade" />
    </span>
  )
}

function Hero({ pendingUrl, onPendingUrl, onAuth }) {
  const [url, setUrl] = useState(pendingUrl)
  const [error, setError] = useState('')
  const [opening, setOpening] = useState(() => !pendingUrl && !reducedMotion())
  const inputRef = useRef(null)
  const check = validateUrl(url)
  const shownError = error || (check.early ? check.error : '')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (check.error) {
      setError(check.error)
      inputRef.current?.focus()
      return
    }
    primeSound()
    onPendingUrl(check.url)
    cutFeedback()
  }

  const reset = () => {
    onPendingUrl('')
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  return (
    <section className="hero container">
      <h1>Long links,<br />cut short.</h1>
      <p className="hero__lead">Paste a link and snip it down to something you can say out loud, print on a poster or fit in a text.</p>

      {pendingUrl ? (
        <div className="mat">
          <p className="cut-summary" role="status">
            Cut from {pendingUrl.length} characters to {shortUrlFor(SAMPLE_CODE).length}
          </p>
          <CutStrip shortUrl={shortUrlFor(SAMPLE_CODE)} originalUrl={pendingUrl} live={false} />
          <div className="mat__foot">
            <p className="mat__note"><strong>This is a preview, so the link isn’t live yet.</strong> Log in or sign up and your URL will be waiting for you.</p>
            <button type="button" className="btn btn--mat" onClick={reset}>Try another</button>
            <button type="button" className="btn btn--primary btn--large" onClick={() => onAuth('signup')}>Make it live</button>
          </div>
        </div>
      ) : (
        <form className="mat" onSubmit={handleSubmit} onPointerDown={() => setOpening(false)} onFocus={() => setOpening(false)} noValidate>
          <Strip id="hero-url" value={url} onChange={(v) => { setUrl(v); setError('') }} invalid={Boolean(shownError)} inputRef={inputRef}>
            {opening && <OpeningCut onDone={() => setOpening(false)} />}
          </Strip>
          <div className="mat__foot">
            <div id="hero-url-note" className="mat__note">
              {shownError ? <Notice>{shownError}</Notice>
                : check.url ? <span>Goes to <strong>{check.hostname}</strong></span>
                  : <span>Try it now. You only need an account to make the link live.</span>}
            </div>
            <button type="submit" className="btn btn--primary btn--large"><SnipIcon /> Snip</button>
          </div>
        </form>
      )}
    </section>
  )
}

function InUse() {
  const link = <>{withoutProtocol(window.location.origin)}/<b>spring-menu</b></>
  return (
    <section className="uses container" aria-labelledby="uses-title">
      <h2 id="uses-title">Short enough to go anywhere</h2>
      <div className="uses__grid">
        <figure className="use use--poster">
          <div className="poster">
            <p className="poster__title">The spring menu is here</p>
            <Qr value={window.location.origin} size={112} />
            <p className="use__link">{link}</p>
          </div>
          <figcaption>On a poster, where nobody can click</figcaption>
        </figure>
        <figure className="use use--message">
          <div className="message">
            <p>Where are we eating on Friday?</p>
            <p className="message__mine">Here, have a look: <span className="use__link">{link}</span></p>
          </div>
          <figcaption>In a message, without filling the screen</figcaption>
        </figure>
        <figure className="use use--card">
          <div className="card">
            <p><strong>Harbour Café</strong><br />Open every evening from six</p>
            <p className="use__link">{link}</p>
          </div>
          <figcaption>On a card, short enough to type</figcaption>
        </figure>
      </div>
    </section>
  )
}

function Lengths() {
  const [index, setIndex] = useState(0)
  const long = withoutProtocol(EXAMPLES[index][1])
  const short = withoutProtocol(shortUrlFor(SAMPLE_CODE))

  return (
    <section className="lengths" id="lengths">
      <div className="container">
        <div className="lengths__head">
          <h2>See what comes off</h2>
          <Segments legend="Example link" hideLegend options={EXAMPLES.map(([label], i) => [i, label])} value={index} onChange={setIndex} />
        </div>
        <dl className="lengths__pair">
          <div><dt><strong><RollingNumber value={long.length} /></strong> characters before</dt><dd className="lengths__long" key={index}>{long}</dd></div>
          <div><dt><strong><RollingNumber value={short.length} /></strong> characters after</dt><dd className="lengths__short">{short}</dd></div>
        </dl>
      </div>
    </section>
  )
}

export function Landing({ pendingUrl, onPendingUrl, onAuthOpen }) {
  const [auth, setAuth] = useState('')
  const openAuth = (step) => {
    setAuth(step)
    onAuthOpen()
  }

  return (
    <>
      <header className="topbar">
        <div className="container topbar__inner">
          <a href="/" className="topbar__home"><Logo /></a>
          <nav className="topbar__anchors" aria-label="Page">
            <a href="#story">How it works</a>
            <a href="#questions">Questions</a>
          </nav>
          <div className="topbar__end">
            <ThemeToggle />
            <button type="button" className="btn" onClick={() => openAuth('login')} onPointerEnter={loadAuthDialog}>Log in</button>
          </div>
        </div>
      </header>
      <main>
        <Hero pendingUrl={pendingUrl} onPendingUrl={onPendingUrl} onAuth={openAuth} />
        <Story sampleCode={SAMPLE_CODE} sampleUrl={SAMPLE_URL} visitorUrl={pendingUrl} />
        <InUse />
        <Lengths />
        <section className="questions container" id="questions">
          <h2>Questions</h2>
          <div>
            {QUESTIONS.map(([question, answer]) => (
              <details key={question}>
                <summary>{question} <Icon name="chevron" /></summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="container">
          <div className="close mat">
            <h2>Got a long one?</h2>
            <p>Make an account and cut it down to size.</p>
            <button type="button" className="btn btn--primary btn--large" onClick={() => openAuth('signup')}>Sign up</button>
          </div>
        </section>
      </main>
      <footer className="footer">
        <div className="container footer__inner">
          <span>© {new Date().getFullYear()} Sniplink. Built on AWS Serverless.</span>
          <nav aria-label="Footer"><a href="#story">How it works</a><a href="#questions">Questions</a></nav>
        </div>
      </footer>
      {auth && (
        <Suspense fallback={null}>
          <AuthDialog initialStep={auth} pendingUrl={pendingUrl} onClose={() => setAuth('')} />
        </Suspense>
      )}
    </>
  )
}
