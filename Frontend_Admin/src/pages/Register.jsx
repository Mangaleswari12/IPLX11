import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registerAdmin } from '../data/auth'

function Register() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleRegister = (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    const result = registerAdmin(
      email.trim(),
      username.trim(),
      password
    )

    if (!result.success) {
      setError(result.message)
      return
    }

    setSuccess(result.message)

    setTimeout(() => {
      navigate('/login')
    }, 1200)
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">

        <div className="admin-login-logo">
          IPLX<span>11</span>
        </div>

        <p className="admin-login-label">ADMIN CONTROL PANEL</p>

        <h1>Create Account</h1>

        <p className="admin-login-description">
          Register your admin account to continue.
        </p>

        <form onSubmit={handleRegister}>

          <label>Email</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={e => {
              setEmail(e.target.value)
              setError('')
            }}
            required
          />

          <label>Username</label>
          <input
            type="text"
            placeholder="Create username"
            value={username}
            onChange={e => {
              setUsername(e.target.value)
              setError('')
            }}
            required
          />

          <label>Password</label>
          <div className="admin-password-field">
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Create password"
              value={password}
              onChange={e => {
                setPassword(e.target.value)
                setError('')
              }}
              required
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          <label>Confirm Password</label>
          <input
            type="password"
            placeholder="Confirm your password"
            value={confirmPassword}
            onChange={e => {
              setConfirmPassword(e.target.value)
              setError('')
            }}
            required
          />

          {error && (
            <p className="admin-login-error">{error}</p>
          )}

          {success && (
            <p className="admin-register-success">{success}</p>
          )}

          <button
            type="submit"
            className="admin-login-btn"
          >
            Create Account →
          </button>

        </form>

        <p className="admin-login-footer">
          Already have an account?{' '}
          <Link to="/login">Login</Link>
        </p>

      </div>
    </div>
  )
}

export default Register