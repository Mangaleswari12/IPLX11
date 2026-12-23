import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  checkAdminEmail,
  resetAdminPassword
} from '../data/auth'

function ForgotPassword() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const [emailVerified, setEmailVerified] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleVerifyEmail = (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    const exists = checkAdminEmail(email.trim())

    if (!exists) {
      setError('Email is not registered.')
      return
    }

    setEmailVerified(true)
  }

  const handleResetPassword = (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.')
      return
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    const updated = resetAdminPassword(
      email.trim(),
      password
    )

    if (updated) {
      setSuccess('Password changed successfully!')

      setTimeout(() => {
        navigate('/login')
      }, 1500)
    } else {
      setError('Unable to reset password. Try again.')
    }
  }

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">

        <div className="admin-login-logo">
          IPLX<span>11</span>
        </div>

        <p className="admin-login-label">ADMIN CONTROL PANEL</p>

        <h1>Forgot Password?</h1>

        <p className="admin-login-description">
          {emailVerified
            ? 'Create a new password for your account.'
            : 'Enter your registered email address.'}
        </p>

        {!emailVerified ? (

          <form onSubmit={handleVerifyEmail}>

            <label>Email Address</label>

            <input
              type="email"
              placeholder="Enter registered email"
              value={email}
              onChange={e => {
                setEmail(e.target.value)
                setError('')
              }}
              required
            />

            {error && (
              <p className="admin-login-error">{error}</p>
            )}

            <button
              type="submit"
              className="admin-login-btn"
            >
              Verify Email →
            </button>

          </form>

        ) : (

          <form onSubmit={handleResetPassword}>

            <label>New Password</label>

            <div className="admin-password-field">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter new password"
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

            <label>Confirm New Password</label>

            <input
              type="password"
              placeholder="Confirm new password"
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
              Reset Password →
            </button>

          </form>

        )}

        <p className="admin-login-footer">
          Remember your password?{' '}
          <Link to="/login">Back to Login</Link>
        </p>

      </div>
    </div>
  )
}

export default ForgotPassword