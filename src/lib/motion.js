import { useLayoutEffect, useRef } from 'react'

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Slides a marker to the active item inside a container. Only `transform` is
 * animated: the marker takes its new box at once and plays back from the old one.
 * The active item's offset parent must be the container. Returns [containerRef, markerRef].
 */
export function useSlidingMarker(activeSelector, activeKey) {
  const container = useRef(null)
  const marker = useRef(null)
  const box = useRef(null)

  useLayoutEffect(() => {
    // The marker isn't on screen, as on the auth panel's code steps.
    if (!container.current) return
    const place = (animate) => {
      const active = container.current.querySelector(activeSelector)
      const el = marker.current
      if (!active || !active.offsetWidth) return
      const next = { x: active.offsetLeft, y: active.offsetTop, w: active.offsetWidth, h: active.offsetHeight }
      const last = box.current
      box.current = next
      Object.assign(el.style, { left: `${next.x}px`, top: `${next.y}px`, width: `${next.w}px`, height: `${next.h}px`, opacity: 1 })
      if (animate && last && !reducedMotion()) {
        el.animate(
          [{ transform: `translate(${last.x - next.x}px, ${last.y - next.y}px) scaleX(${last.w / next.w})` }, { transform: 'none' }],
          { duration: 240, easing: 'cubic-bezier(.2,.9,.25,1)' },
        )
      }
    }
    place(true)
    const observer = new ResizeObserver(() => place(false))
    observer.observe(container.current)
    return () => observer.disconnect()
  }, [activeSelector, activeKey])

  return [container, marker]
}
