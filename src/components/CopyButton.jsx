import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icons'
import { copyText } from '../lib/clipboard'
import { copyFeedback } from '../lib/feedback'

export function CopyButton({ text, className = 'btn', autoFocus = false, onCopied }) {
  const [copied, setCopied] = useState(false)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])

  const handleCopy = async () => {
    await copyText(text)
    setCopied(true)
    copyFeedback()
    onCopied?.()
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), 2000)
  }

  return (
    <button type="button" className={className} onClick={handleCopy} autoFocus={autoFocus}>
      <Icon name={copied ? 'check' : 'copy'} />
      <span className="copy-label" aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
    </button>
  )
}
