import { AuthCard } from './AuthCard'
import { Modal } from './components/Modal'
import { withoutProtocol } from './lib/links'

export default function AuthDialog({ initialStep, pendingUrl, onClose }) {
  return (
    <Modal title="Your Sniplink account" onClose={onClose} keepOnOutsideClick>
      {pendingUrl && <p className="auth__waiting">Ready to cut: <span className="mono">{withoutProtocol(pendingUrl)}</span></p>}
      <AuthCard initialStep={initialStep} />
    </Modal>
  )
}
