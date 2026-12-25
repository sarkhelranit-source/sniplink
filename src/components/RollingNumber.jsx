const DIGITS = '0123456789'

/** A counter whose digits roll to their new value. Screen readers get the plain number. */
export function RollingNumber({ value }) {
  const digits = String(value).split('')
  return (
    <span className="roll">
      <span className="sr-only">{value}</span>
      {digits.map((digit, i) => (
        // Keyed from the right, so the units column stays the units column.
        <span className="roll__digit" key={digits.length - i} aria-hidden="true">
          <span style={{ transform: `translateY(${-Number(digit) * 10}%)` }}>{DIGITS.split('').map((d) => <i key={d}>{d}</i>)}</span>
        </span>
      ))}
    </span>
  )
}
