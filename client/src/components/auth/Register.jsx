
import { useState } from 'react'
import './Auth.css'

function Register({ onRegister, onSwitchToLogin, loading, error }) {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [validationError, setValidationError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setValidationError('')

    if (password.length < 6) {
      setValidationError('Password must contain at least 6 characters.')
      return
    }

    if (password !== confirmPassword) {
      setValidationError('Passwords do not match.')
      return
    }

    onRegister({ username, email, password })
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
          <h2>Create your account ✨</h2>
          <p>Join the conversation. Your people are waiting.</p>
        </div>

        <form onSubmit={handleSubmit}>
          <label htmlFor="register-username">Username</label>

          <input
            id="register-username"
            type="text"
            placeholder="Choose a username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            required
          />

          <label htmlFor="register-email">Email address</label>

          <input
            id="register-email"
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            required
          />

          <label htmlFor="register-password">Password</label>

          <div className="password-field">
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              placeholder="At least 6 characters"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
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

          <label htmlFor="confirm-password">Confirm password</label>

          <input
            id="confirm-password"
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password again"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            autoComplete="new-password"
            required
          />

          {(validationError || error) && (
            <p className="auth-error">
              {validationError || error}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading}
          >
            {loading ? 'Creating account...' : 'Create account →'}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account?{' '}
          <button type="button" onClick={onSwitchToLogin}>
            Sign in
          </button>
        </p>
      </div>

      <p className="auth-footer">
        © 2026 Chatzy. Made for meaningful conversations.
      </p>
    </div>
  )
}

export default Register
