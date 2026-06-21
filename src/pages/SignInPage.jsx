import { useState } from 'react'
import { useApp } from '../context/AppContext'
import './SignInPage.css'

export default function SignInPage() {
  const { login, setPage } = useApp()

  const [mode, setMode]           = useState('signin') // 'signin' | 'signup'
  const [email, setEmail]         = useState('')
  const [password, setPassword]   = useState('')
  const [remember, setRemember]   = useState(false)
  const [status, setStatus]       = useState('idle')   // idle|loading|error|success
  const [errorMsg, setErrorMsg]   = useState('')
  const [showPass, setShowPass]   = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!email || !password) {
      setStatus('error')
      setErrorMsg('Please fill in all fields.')
      return
    }
    if (password.length < 4) {
      setStatus('error')
      setErrorMsg('Password must be at least 4 characters.')
      return
    }
    setStatus('loading')
    setErrorMsg('')
    await new Promise((r) => setTimeout(r, 1100))
    setStatus('success')
    const name = email.split('@')[0]
    setTimeout(() => {
      login({ email, name })
      // Go to basic details to fill in profile info after first sign in
      setPage('basic-details')
    }, 700)
  }

  function handleSocial(provider) {
    setStatus('loading')
    setTimeout(() => {
      const name = `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`
      login({ email: `user@${provider}.com`, name })
      setPage('basic-details')
    }, 900)
  }

  return (
    <div className="signin-page">
      <div className="signin-card">

        {/* Toggle tabs */}
        <div className="signin-tabs">
          <button
            className={`signin-tab ${mode === 'signin' ? 'signin-tab--active' : ''}`}
            onClick={() => { setMode('signin'); setStatus('idle'); setErrorMsg('') }}
            type="button"
          >
            Sign In
          </button>
          <button
            className={`signin-tab ${mode === 'signup' ? 'signin-tab--active' : ''}`}
            onClick={() => { setMode('signup'); setStatus('idle'); setErrorMsg('') }}
            type="button"
          >
            Sign Up
          </button>
        </div>

        <h1 className="signin-title">
          {mode === 'signin' ? 'Welcome Back 👋' : 'Create Account'}
        </h1>
        <p className="signin-subtitle">
          {mode === 'signin'
            ? 'Sign in to continue to CareerConnect'
            : 'Join CareerConnect to find your dream job'}
        </p>

        {/* Status banners */}
        {status === 'error' && (
          <div className="status-banner status-banner--error" role="alert">❌ {errorMsg}</div>
        )}
        {status === 'success' && (
          <div className="status-banner status-banner--success" role="status">
            ✅ {mode === 'signin' ? 'Signed in!' : 'Account created!'} Redirecting…
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="si-email">Email Address</label>
            <input id="si-email" type="email" className="form-input"
              placeholder="you@example.com"
              value={email} onChange={(e) => setEmail(e.target.value)}
              autoComplete="email" required />
          </div>

          <div className="form-field form-field--password">
            <label className="form-label" htmlFor="si-pass">Password</label>
            <div className="pass-wrap">
              <input id="si-pass"
                type={showPass ? 'text' : 'password'}
                className="form-input"
                placeholder="Enter password"
                value={password} onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
                required />
              <button type="button" className="show-pass-btn"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}>
                {showPass ? '🙈' : '👁'}
              </button>
            </div>
          </div>

          {mode === 'signin' && (
            <div className="signin-row">
              <label className="remember-label">
                <input type="checkbox" checked={remember}
                  onChange={(e) => setRemember(e.target.checked)} />
                <span>Remember me</span>
              </label>
              <button type="button" className="forgot-link"
                onClick={() => alert('Password reset link sent!')}>
                Forgot password?
              </button>
            </div>
          )}

          <button
            type="submit"
            className={`signin-submit-btn ${status === 'loading' ? 'signin-submit-btn--loading' : ''}`}
            disabled={status === 'loading' || status === 'success'}
          >
            {status === 'loading'
              ? <span className="spinner" aria-label="Please wait…" />
              : status === 'success'
              ? '✓ Done'
              : mode === 'signin' ? 'SIGN IN' : 'CREATE ACCOUNT'}
          </button>
        </form>

        <div className="signin-divider"><span>or continue with</span></div>

        <div className="social-row">
          <button className="social-btn social-btn--google" onClick={() => handleSocial('google')}>
            <GoogleIcon /> Google
          </button>
          <button className="social-btn social-btn--facebook" onClick={() => handleSocial('facebook')}>
            <FacebookIcon /> Facebook
          </button>
        </div>

        <p className="signin-footer">
          {mode === 'signin'
            ? <>Don't have an account? <button className="toggle-mode-link" onClick={() => setMode('signup')}>Sign Up</button></>
            : <>Already have an account? <button className="toggle-mode-link" onClick={() => setMode('signin')}>Sign In</button></>
          }
        </p>
      </div>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20H24v8h11.3C33.7 33.1 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34 6.5 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20c11 0 20-8 20-20 0-1.3-.2-2.7-.4-4z"/>
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 15.1 18.9 12 24 12c3 0 5.7 1.1 7.8 2.9l5.7-5.7C34 6.5 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/>
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-1.9 13.5-5.1l-6.3-5.2A11.9 11.9 0 0 1 24 36c-5.2 0-9.6-3.3-11.3-8H6.2C9.5 38.8 16.3 44 24 44z"/>
      <path fill="#1976D2" d="M43.6 20H24v8h11.3c-.9 2.4-2.5 4.4-4.6 5.7l6.3 5.2C40.6 35.8 44 30.3 44 24c0-1.3-.2-2.7-.4-4z"/>
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#fff" d="M26.5 48V28h6.7l1-7.8h-7.7v-5c0-2.2.6-3.7 3.8-3.7H34.5V4.4A50.4 50.4 0 0 0 28.8 4C22.8 4 18.7 7.7 18.7 14.3v7.9H12v7.8h6.7V48z"/>
    </svg>
  )
}
