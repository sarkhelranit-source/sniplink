import { Icon } from './Icons'
import { setTheme, useResolvedTheme } from '../lib/theme'

export function ThemeToggle() {
  const next = useResolvedTheme() === 'dark' ? 'light' : 'dark'
  const label = `Switch to ${next} mode`
  return (
    <button type="button" className="icon-btn" onClick={() => setTheme(next)} aria-label={label} title={label}>
      <Icon name={next === 'dark' ? 'moon' : 'sun'} />
    </button>
  )
}
