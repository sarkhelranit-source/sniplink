import { useId, useState } from 'react'

/** Labelled input with optional hint and error. Password fields get a show/hide button. */
export function Field({ label, hint, error, type = 'text', optional = false, ...input }) {
  const id = useId()
  const [shown, setShown] = useState(false)
  const isPassword = type === 'password'
  const note = error || hint

  return (
    <div className="field">
      <label htmlFor={id}>
        {label}{optional && <span className="field__optional"> (optional)</span>}
      </label>
      <div className="field__control">
        <input
          id={id}
          type={isPassword && shown ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={note ? `${id}-note` : undefined}
          {...input}
        />
        {isPassword && (
          <button
            type="button" className="field__reveal" onClick={() => setShown(!shown)}
            aria-label={`${shown ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          >
            {shown ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {note && <p id={`${id}-note`} className={error ? 'field__note field__note--error' : 'field__note'}>{note}</p>}
    </div>
  )
}
