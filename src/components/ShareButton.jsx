import { Icon } from './Icons'

const canShare = typeof navigator.share === 'function'

/** Opens the device's own share menu. Renders nothing where there isn't one. */
export function ShareButton({ url, className = 'icon-btn', label = '' }) {
  if (!canShare) return null
  const share = () => navigator.share({ url }).catch(() => { /* They closed the menu. */ })
  return (
    <button type="button" className={className} onClick={share} aria-label={label || undefined} title={label || undefined}>
      <Icon name="share" />{!label && ' Share'}
    </button>
  )
}
