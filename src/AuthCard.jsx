import { useState } from 'react'
import { signIn, signUp, confirmSignUp, resendSignUpCode, resetPassword, confirmResetPassword } from 'aws-amplify/auth'
import { Field } from './components/Field'
import { Notice } from './components/Notice'
import { PasswordRules } from './components/PasswordRules'
import { useSlidingMarker } from './lib/motion'
import './AuthCard.css'

// On phones, opening the keyboard straight away would hide half the sheet.
const canHover = window.matchMedia('(hover: hover)').matches

export const AuthCard = ({ initialStep = 'login' }) => {
  // 'login' | 'signup' | 'confirm' | 'forgot' | 'forgot-code' | 'forgot-password'
  const [step, setStep] = useState(initialStep)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [otp, setOtp] = useState('')

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const [tabsRef, markerRef] = useSlidingMarker('[aria-pressed="true"]', step)

  const go = (next) => {
    setStep(next)
    setError('')
    setMessage('')
  }

  /** Runs one Cognito call with the shared loading and error handling. */
  const run = (action, fallback) => async (e) => {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)
    try {
      await action()
    } catch (err) {
      setError(err.message || fallback)
    } finally {
      setLoading(false)
    }
  }

  // On success the Authenticator provider hears the Hub event and swaps this panel out.
  const logIn = async () => {
    const { isSignedIn, nextStep } = await signIn({ username: email, password })
    if (isSignedIn) return
    if (nextStep.signInStep === 'CONFIRM_SIGN_UP') {
      setOtp('')
      go('confirm')
      await resendSignUpCode({ username: email })
    } else if (nextStep.signInStep === 'RESET_PASSWORD') {
      go('forgot')
      setMessage('You need to set a new password before logging in.')
    } else {
      throw new Error('This account needs a sign-in step that Sniplink doesn’t support yet.')
    }
  }

  const handleSignIn = run(logIn, 'Error signing in')

  const handleSignUp = run(async () => {
    const { nextStep } = await signUp({
      username: email,
      password,
      options: { userAttributes: { name: name || email.split('@')[0] } },
    })
    if (nextStep.signUpStep === 'CONFIRM_SIGN_UP') {
      setOtp('')
      go('confirm')
    } else if (nextStep.signUpStep === 'DONE') {
      await logIn()
    }
  }, 'Error signing up')

  const handleConfirmOtp = run(async () => {
    await confirmSignUp({ username: email, confirmationCode: otp })
    // After confirmation, we need to sign in manually
    go('login')
    await logIn()
  }, 'Invalid confirmation code')

  const handleResend = run(async () => {
    await resendSignUpCode({ username: email })
    setMessage('New code sent.')
  }, 'Could not send a new code')

  const handleForgotPasswordRequest = run(async () => {
    const { nextStep } = await resetPassword({ username: email })
    if (nextStep.resetPasswordStep === 'CONFIRM_RESET_PASSWORD_WITH_CODE') {
      setOtp('')
      setPassword('')
      go('forgot-code')
    }
  }, 'Error requesting password reset')

  const handleVerifyOtpOnly = (e) => {
    e.preventDefault()
    go('forgot-password')
  }

  const handleForgotPasswordConfirm = run(async () => {
    try {
      await confirmResetPassword({ username: email, confirmationCode: otp, newPassword: password })
    } catch (err) {
      if (err.name === 'CodeMismatchException' || err.message?.toLowerCase().includes('code')) go('forgot-code')
      throw err
    }
    // Auto sign in after reset
    go('login')
    await logIn()
  }, 'Error confirming password reset')

  const emailField = (
    <Field label="Email" name="email" type="email" autoComplete="username" data-autofocus={canHover || undefined} value={email} onChange={(e) => setEmail(e.target.value)} required />
  )
  const codeField = (
    <Field
      label="Code from the email" autoComplete="one-time-code" inputMode="numeric" className="code-input"
      value={otp} onChange={(e) => setOtp(e.target.value.trim())} required autoFocus
    />
  )
  const newPasswordFields = (label) => (
    <>
      <Field label={label} name="password" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
      <PasswordRules password={password} />
    </>
  )
  const submit = (label, busy) => (
    <button type="submit" className="btn btn--primary btn--large" disabled={loading}>{loading ? busy : label}</button>
  )
  const notices = (
    <>
      {error && <Notice>{error}</Notice>}
      {message && <Notice tone="ok">{message}</Notice>}
    </>
  )

  if (step === 'login' || step === 'signup') {
    const isLogin = step === 'login'
    return (
      <div className="auth">
        <div className="auth__tabs" ref={tabsRef}>
          <span className="auth__marker" ref={markerRef} aria-hidden="true" />
          <button type="button" aria-pressed={isLogin} onClick={() => go('login')}>Log in</button>
          <button type="button" aria-pressed={!isLogin} onClick={() => go('signup')}>Sign up</button>
        </div>
        <form key={step} className="auth__form" onSubmit={isLogin ? handleSignIn : handleSignUp}>
          {!isLogin && <Field label="Name" autoComplete="name" data-autofocus={canHover || undefined} value={name} onChange={(e) => setName(e.target.value)} required />}
          {emailField}
          {isLogin
            ? <Field label="Password" name="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            : newPasswordFields('Password')}
          {notices}
          {isLogin ? submit('Log in', 'Logging in…') : submit('Create account', 'Creating account…')}
          {isLogin && <button type="button" className="text-btn" onClick={() => go('forgot')}>Forgot your password?</button>}
        </form>
      </div>
    )
  }

  const steps = {
    confirm: {
      title: 'Confirm your email', text: <>We sent a code to <strong>{email}</strong>.</>,
      onSubmit: handleConfirmOtp, fields: codeField, button: submit('Confirm', 'Confirming…'),
      extra: <button type="button" className="text-btn" onClick={handleResend} disabled={loading}>Send a new code</button>,
    },
    forgot: {
      title: 'Reset your password', text: 'Enter your email and we’ll send you a code.',
      onSubmit: handleForgotPasswordRequest, fields: emailField, button: submit('Send code', 'Sending…'),
    },
    'forgot-code': {
      title: 'Enter your code', text: <>We sent a code to <strong>{email}</strong>.</>,
      onSubmit: handleVerifyOtpOnly, fields: codeField, button: submit('Continue', 'Checking…'),
    },
    'forgot-password': {
      title: 'Choose a new password', text: 'You’ll be logged in once it’s saved.',
      onSubmit: handleForgotPasswordConfirm, fields: newPasswordFields('New password'), button: submit('Save password', 'Saving…'),
    },
  }
  const current = steps[step]

  return (
    <div className="auth">
      <form key={step} className="auth__form" onSubmit={current.onSubmit}>
        <div>
          <h3>{current.title}</h3>
          <p>{current.text}</p>
        </div>
        {current.fields}
        {notices}
        {current.button}
        {current.extra}
        <button type="button" className="text-btn" onClick={() => go('login')}>Back to log in</button>
      </form>
    </div>
  )
}
