import { useState } from 'react'
import { Modal } from './Modal'
import { Notice } from './Notice'

/** `onConfirm` may reject; its message is shown here and the dialog stays open. */
export function ConfirmDialog({ title, children, confirmLabel, busyLabel, onConfirm, onClose }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const confirm = async () => {
    setBusy(true)
    setError('')
    try {
      await onConfirm()
    } catch (err) {
      setError(err.message)
      setBusy(false)
    }
  }

  return (
    <Modal title={title} onClose={onClose}>
      {children}
      {error && <Notice>{error}</Notice>}
      <div className="modal__actions">
        <button type="button" className="btn" data-close data-autofocus>Keep it</button>
        <button type="button" className="btn btn--danger" onClick={confirm} disabled={busy}>
          {busy ? busyLabel : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}
