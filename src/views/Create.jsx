import { lazy, Suspense, useRef, useState } from 'react'
import { CopyButton } from '../components/CopyButton'
import { CutStrip } from '../components/CutStrip'
import { Field } from '../components/Field'
import { Icon, SnipIcon } from '../components/Icons'
import { Notice } from '../components/Notice'
import { Qr } from '../components/Qr'
import { Segments } from '../components/Segments'
import { ShareButton } from '../components/ShareButton'
import { Strip } from '../components/Strip'
import { createLink } from '../lib/api'
import { shortUrlFor, withoutProtocol } from '../lib/links'
import { aliasError, validateUrl } from '../lib/validateUrl'
import { cutFeedback, primeSound } from '../lib/feedback'
import './Create.css'

const QrDialog = lazy(() => import('../components/QrDialog'))

const EXPIRY = [
  ['never', 'Never'],
  ['1', '1 day'],
  ['7', '7 days'],
  ['30', '30 days'],
  ['custom', 'Pick a date'],
]

const parseTags = (text) => text.split(',').map((t) => t.trim()).filter(Boolean)

function expiryDate(expiry, customDate) {
  if (expiry === 'never') return null
  if (expiry === 'custom') return new Date(customDate)
  return new Date(Date.now() + Number(expiry) * 24 * 60 * 60 * 1000)
}

export function Create({ initialUrl, history, onCreated }) {
  const [url, setUrl] = useState(initialUrl)
  const [alias, setAlias] = useState('')
  const [password, setPassword] = useState('')
  const [tags, setTags] = useState('')
  const [expiry, setExpiry] = useState('never')
  const [customDate, setCustomDate] = useState('')
  const [showOptions, setShowOptions] = useState(false)

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resultCode, setResultCode] = useState('')
  const [qrCode, setQrCode] = useState('')
  const [copies, setCopies] = useState(0)
  const inputRef = useRef(null)

  // Looked up rather than stored, so a link deleted in the Links view leaves here too.
  const result = history.find((h) => h.shortcode === resultCode)
  const check = validateUrl(url)
  const shownError = error || (check.early ? check.error : '')
  const badAlias = aliasError(alias)
  const tagList = parseTags(tags)

  const changeUrl = (value) => { setUrl(value); setError('') }

  const startOver = () => {
    setResultCode('')
    // The input mounts on the next render.
    requestAnimationFrame(() => inputRef.current?.focus())
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setError('')

    const { url: finalUrl, error: urlError } = validateUrl(url)
    if (urlError) {
      setError(urlError)
      inputRef.current?.focus()
      return
    }
    if (badAlias) {
      setShowOptions(true)
      setError(`Check the custom alias. ${badAlias}`)
      return
    }
    const expiresAt = expiryDate(expiry, customDate)
    if (expiresAt && !(expiresAt > new Date())) {
      setShowOptions(true)
      setError(customDate ? 'Choose an expiry date in the future.' : 'Choose an expiry date, or set expiry to Never.')
      return
    }

    const payload = { url: finalUrl }
    if (alias.trim()) payload.customAlias = alias.trim()
    if (expiresAt) payload.expiresAt = expiresAt.toISOString()
    if (password) payload.password = password
    if (tags.trim()) payload.tags = tagList

    primeSound()
    setLoading(true)
    try {
      const { shortcode } = await createLink(payload)
      onCreated({ shortcode, originalUrl: finalUrl, createdAt: new Date().toLocaleTimeString() })
      setResultCode(shortcode)
      setCopies(0)
      cutFeedback()
      setUrl('')
      setAlias('')
      setExpiry('never')
      setCustomDate('')
      setPassword('')
      setTags('')
      setShowOptions(false)
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const resultUrl = result && shortUrlFor(result.shortcode)

  return (
    <>
      <h1 className="view-title">Cut a link</h1>

      {result ? (
        <section className="mat" aria-label="Your short link">
          <p className="cut-summary" role="status">
            Cut from {result.originalUrl.length} characters to {resultUrl.length}
          </p>
          <CutStrip key={result.shortcode} shortUrl={resultUrl} originalUrl={result.originalUrl} flash={copies} />
          <div className="result">
            <div className="result__actions">
              <CopyButton key={result.shortcode} text={resultUrl} className="btn btn--primary btn--large" autoFocus onCopied={() => setCopies((n) => n + 1)} />
              <ShareButton url={resultUrl} className="btn btn--mat" />
              <a className="btn btn--mat" href={resultUrl} target="_blank" rel="noopener noreferrer"><Icon name="open" /> Open</a>
              <button type="button" className="btn btn--mat" onClick={startOver}><Icon name="strip" /> Cut another</button>
            </div>
            <button type="button" className="result__qr" onClick={() => setQrCode(result.shortcode)} aria-label="Enlarge QR code">
              <Qr value={resultUrl} size={104} />
            </button>
          </div>
        </section>
      ) : (
        <form onSubmit={handleSubmit} noValidate>
          <div className="mat">
            <Strip id="url-input" value={url} onChange={changeUrl} pending={loading} invalid={Boolean(shownError)} inputRef={inputRef} />
            <div className="mat__foot">
              <div id="url-input-note" className="mat__note">
                {shownError ? <Notice>{shownError}</Notice>
                  : check.url ? <span>Goes to <strong>{check.hostname}</strong></span>
                    : <span>No https:// needed. It is added for you.</span>}
              </div>
              <button id="shorten-btn" type="submit" className="btn btn--primary btn--large" disabled={loading}>
                <SnipIcon /> {loading ? 'Snipping…' : 'Snip'}
              </button>
            </div>
          </div>

          <div className="options">
            <button type="button" className="options__toggle" aria-expanded={showOptions} aria-controls="link-options" onClick={() => setShowOptions(!showOptions)}>
              <Icon name="chevron" /> Link options
              <span>alias, expiry, password, tags</span>
            </button>
            <div id="link-options" className="options__fold" data-open={showOptions || undefined} inert={!showOptions}><div className="options__grid">
              <Field
                label="Custom alias" optional value={alias} onChange={(e) => setAlias(e.target.value)}
                placeholder="my-portfolio" error={badAlias} autoComplete="off" autoCapitalize="off" spellCheck="false"
                hint={alias.trim() ? withoutProtocol(shortUrlFor(alias.trim())) : 'Left empty, you get a random 6-character code.'}
              />
              <Field
                label="Password" optional type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                hint="Visitors must enter it to open the link." autoComplete="new-password"
              />
              <div className="expiry">
                <Segments legend="Expires" options={EXPIRY} value={expiry} onChange={setExpiry} />
                {expiry === 'custom' && (
                  <Field label="Expiry date and time" type="datetime-local" value={customDate} onChange={(e) => setCustomDate(e.target.value)} />
                )}
              </div>
              <div>
                <Field label="Tags" optional value={tags} onChange={(e) => setTags(e.target.value)} placeholder="work, social" hint="Separate tags with commas." />
                {tagList.length > 0 && <div className="chips">{tagList.map((t, i) => <span className="chip" key={i}>{t}</span>)}</div>}
              </div>
            </div></div>
          </div>
        </form>
      )}

      {history.length > 0 && (
        <section className="recent">
          <h2>Cut this session</h2>
          <ul>
            {history.map((item) => (
              <li key={item.shortcode}>
                <div>
                  <a href={shortUrlFor(item.shortcode)} target="_blank" rel="noopener noreferrer">{withoutProtocol(shortUrlFor(item.shortcode))}</a>
                  <p>{withoutProtocol(item.originalUrl)}</p>
                </div>
                <time>{item.createdAt}</time>
                <CopyButton text={shortUrlFor(item.shortcode)} className="btn btn--small" />
              </li>
            ))}
          </ul>
        </section>
      )}

      {qrCode && <Suspense fallback={null}><QrDialog shortcode={qrCode} onClose={() => setQrCode('')} /></Suspense>}
    </>
  )
}
