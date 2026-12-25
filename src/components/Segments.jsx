import { useId } from 'react'
import { useSlidingMarker } from '../lib/motion'

/** One choice from a short list. `options` is [[value, label], …]. */
export function Segments({ legend, hideLegend = false, options, value, onChange }) {
  const name = useId()
  const [containerRef, markerRef] = useSlidingMarker('label:has(:checked)', value)
  return (
    <fieldset className="field">
      <legend className={hideLegend ? 'sr-only' : undefined}>{legend}</legend>
      <div className="segments" ref={containerRef}>
        <span className="segments__marker" ref={markerRef} aria-hidden="true" />
        {options.map(([option, label]) => (
          <label key={option}>
            <input type="radio" name={name} value={option} checked={value === option} onChange={() => onChange(option)} />
            <span>{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
