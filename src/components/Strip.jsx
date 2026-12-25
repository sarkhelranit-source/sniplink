import { useState } from 'react'
import { Icon } from './Icons'
import { RollingNumber } from './RollingNumber'
import { Ruler } from './Ruler'
import './Strip.css'

const canPaste = typeof navigator.clipboard?.readText === 'function'

/** The paper strip a URL is typed on, with its ruler and the blade that crosses it while pending. */
export function Strip({ id, value, onChange, pending = false, invalid = false, inputRef, children }) {
  const [scroll, setScroll] = useState(0)

  const paste = async () => {
    try {
      const text = await navigator.clipboard.readText()
      if (text) onChange(text.trim())
    } catch {
      // Permission refused: leave them in the field, ready to paste by hand.
    }
    inputRef.current?.focus()
  }

  return (
    <div className="strip-block">
      <div className="strip-block__top">
        <label htmlFor={id}>Your long link</label>
        <span className="strip-block__count"><RollingNumber value={value.trim().length} /> characters</span>
      </div>
      <Ruler length={value.length} scroll={scroll} />
      <div className={`strip ${pending ? 'strip--pending' : ''} ${invalid ? 'strip--invalid' : ''}`}>
        <input
          id={id} ref={inputRef} type="text" inputMode="url" className="strip__input"
          placeholder="Paste a long URL" value={value} readOnly={pending}
          onChange={(e) => onChange(e.target.value)}
          onScroll={(e) => setScroll(e.currentTarget.scrollLeft)}
          autoComplete="off" autoCapitalize="off" spellCheck="false"
          aria-invalid={invalid || undefined} aria-describedby={`${id}-note`}
        />
        {value && !pending && (
          <button type="button" className="strip__tool" onClick={() => { onChange(''); inputRef.current?.focus() }}>
            <Icon name="close" size={16} /> <span>Clear</span>
          </button>
        )}
        {!value && canPaste && (
          <button type="button" className="strip__tool" onClick={paste}>
            <Icon name="paste" size={16} /> <span>Paste</span>
          </button>
        )}
        {children}
        {pending && <span className="strip__blade" aria-hidden="true" />}
      </div>
    </div>
  )
}
