/** One tick per character, so it measures whatever monospace text sits below it. */
export function Ruler({ length, scroll = 0 }) {
  const marks = Math.max(16, Math.ceil(length / 10) + 2)
  return (
    <div className="ruler" aria-hidden="true">
      <div className="ruler__scale" style={{ width: `${marks * 10}ch`, transform: `translateX(${-scroll}px)` }}>
        {Array.from({ length: marks }, (_, i) => (
          <span key={i} className="ruler__mark" style={{ left: `${i * 10}ch` }}><small>{i * 10}</small></span>
        ))}
        {length > 0 && <span className="ruler__cursor" style={{ transform: `translateX(${length}ch)` }} />}
      </div>
    </div>
  )
}
