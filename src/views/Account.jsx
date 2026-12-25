import { useState } from 'react'
import { updatePassword } from 'aws-amplify/auth'
import { Field } from '../components/Field'
import { Notice } from '../components/Notice'
import { Segments } from '../components/Segments'
import { PasswordRules } from '../components/PasswordRules'
import { setTheme, useThemeChoice } from '../lib/theme'
import { cutFeedback, primeSound, setSound, useSound } from '../lib/feedback'
import './Account.css'

const THEMES = [['system', 'Match device'], ['light', 'Light'], ['dark', 'Dark']]

export function Account({ email, signOut }) {
  const theme = useThemeChoice()
  const sound = useSound()
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const toggleSound = (on) => {
    setSound(on)
    if (!on) return
    // Let them hear what they turned on, once the audio has had a moment to start.
    primeSound()
    setTimeout(cutFeedback, 120)
  }

  const handlePasswordUpdate = async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)
    try {
      await updatePassword({ oldPassword, newPassword })
      setMessage('Password updated.')
      setOldPassword('')
      setNewPassword('')
    } catch (err) {
      setError(err.message || 'Failed to update password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <h1 className="view-title">Account</h1>
      <div className="settings">
        <section>
          <h2>Signed in as</h2>
          <div>
            <p className="settings__email">{email}</p>
            <button type="button" className="btn" onClick={signOut}>Sign out</button>
          </div>
        </section>
        <section>
          <h2>Appearance</h2>
          <Segments legend="Colour mode" hideLegend options={THEMES} value={theme} onChange={setTheme} />
        </section>
        <section>
          <h2>Sound</h2>
          <label className="switch">
            <input type="checkbox" role="switch" checked={sound} onChange={(e) => toggleSound(e.target.checked)} />
            <span className="switch__track" aria-hidden="true" />
            Play a snip when a link is cut
          </label>
        </section>
        <section>
          <h2>Change password</h2>
          <form onSubmit={handlePasswordUpdate}>
            <Field label="Current password" type="password" autoComplete="current-password" value={oldPassword} onChange={(e) => setOldPassword(e.target.value)} required />
            <Field label="New password" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
            <PasswordRules password={newPassword} />
            {error && <Notice>{error}</Notice>}
            {message && <Notice tone="ok">{message}</Notice>}
            <button type="submit" className="btn btn--primary" disabled={loading}>{loading ? 'Updating…' : 'Update password'}</button>
          </form>
        </section>
      </div>
    </>
  )
}
