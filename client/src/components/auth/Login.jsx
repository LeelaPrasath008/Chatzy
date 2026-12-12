
import { useState } from 'react'
import './Auth.css'

function Login({ onLogin, onSwitchToRegister, loading, error }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  function handleSubmit(event) {
    event.preventDefault()
    onLogin({ email, password })
  }

  return (
    <div className="auth-page">
      <div className="auth-brand">
        <div className="auth-logo">C</div>
        <h1>Chatzy</h1>
        <p>Your space to connect with everyone.</p>
      </div>

      <div className="auth-card">
        <div className="auth-heading">
          <h2>Welcome back 👋</h2>
          <p>Sign in to pick up right where you left off.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="login-email">Email address</label>

          <input
            id="login-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="login-password">Password</label>

          <div className="password-field">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {error && <p className="auth-error">{error}</p>}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? 'Signing in...' : 'Sign in →'}
          </button>
        </form>

        <p className="auth-switch">
          New to Chatzy?{' '}
          <button type="button" onClick={onSwitchToRegister}>
            Create an account
          </button>
        </p>
      </div>

      <p className="auth-footer">
        © 2026 Chatzy. Made for meaningful conversations.
      </p>
    </div>
  )
}

export default Login
