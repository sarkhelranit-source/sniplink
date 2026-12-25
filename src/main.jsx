import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/hanken-grotesk'
import '@fontsource-variable/geist-mono'
import './index.css'
import App from './App.jsx'
import { Amplify } from 'aws-amplify'
import { startSession } from './lib/session'

Amplify.configure({
  Auth: {
    Cognito: {
      userPoolId: import.meta.env.VITE_COGNITO_USER_POOL_ID,
      userPoolClientId: import.meta.env.VITE_COGNITO_CLIENT_ID,
    }
  }
})
startSession()

// Deploys delete old files, so a tab left open can ask for a chunk that is gone.
// Reload once to pick up the new build; the timestamp stops a reload loop.
window.addEventListener('vite:preloadError', (event) => {
  try {
    if (Date.now() - Number(sessionStorage.getItem('sniplink-reloaded')) < 10000) return
    sessionStorage.setItem('sniplink-reloaded', Date.now())
  } catch {
    return
  }
  event.preventDefault()
  window.location.reload()
})

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
