import { Icon } from './Icons'

// Mirrors the Cognito PasswordPolicy in sniplink.yml. Cognito stays the judge;
// this only shows progress.
const rules = [
  ['8 characters', (p) => p.length >= 8],
  ['Uppercase letter', (p) => /[A-Z]/.test(p)],
  ['Lowercase letter', (p) => /[a-z]/.test(p)],
  ['Number', (p) => /\d/.test(p)],
  ['Symbol', (p) => /[!-/:-@[-`{-~]/.test(p)],
]

export function PasswordRules({ password }) {
  return (
    <ul className="rules" aria-label="Password requirements">
      {rules.map(([label, test]) => {
        const met = test(password)
        return (
          <li key={label} className={met ? 'is-met' : ''}>
            <span className="rules__box">{met && <Icon name="check" size={12} />}</span>
            {label}<span className="sr-only">{met ? ', met' : ', not met yet'}</span>
          </li>
        )
      })}
    </ul>
  )
}
