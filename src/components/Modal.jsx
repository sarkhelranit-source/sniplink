import { useId, useLayoutEffect, useRef } from 'react'
import { Icon } from './Icons'
import { reducedMotion } from '../lib/motion'

/**
 * A dialog that rises in, and a bottom sheet on phones. Any button inside
 * marked `data-close` dismisses it with the exit motion.
 * `keepOnOutsideClick` is for forms, where a stray tap shouldn't lose what was typed.
 */
export function Modal({ title, onClose, keepOnOutsideClick = false, children }) {
  const ref = useRef(null)
  const closing = useRef(false)
  const titleId = useId()

  // A layout effect, so close() runs while the dialog is still in the page and focus goes back to its opener.
  useLayoutEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    dialog.querySelector('[data-autofocus]')?.focus()
    return () => dialog.close()
  }, [])

  const close = () => {
    if (closing.current) return
    closing.current = true
    if (reducedMotion()) return onClose()
    ref.current.classList.add('modal--closing')
    ref.current.animate({ opacity: 0, transform: 'translateY(16px)' }, { duration: 130, easing: 'ease-in', fill: 'forwards' })
      .finished.then(onClose, () => {})
  }

  return (
    <dialog
      ref={ref} className="modal" aria-labelledby={titleId}
      onCancel={(e) => { e.preventDefault(); close() }}
      onClick={(e) => {
        const outside = e.target === ref.current && !keepOnOutsideClick
        if (outside || e.target.closest('[data-close]')) close()
      }}
    >
      <div className="modal__body">
        <header className="modal__head">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="icon-btn" data-close aria-label="Close"><Icon name="close" /></button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
