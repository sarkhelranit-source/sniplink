import { Icon } from './Icons'

export function Notice({ children, tone = 'error' }) {
  return (
    <p className={`notice notice--${tone}`} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={tone === 'error' ? 'alert' : 'check'} /> <span>{children}</span>
    </p>
  )
}
