
import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginAdmin } from '../data/auth'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons'

function Login() {
  const navigate = useNavigate()
    // APPLY SAVED THEME ON ADMIN LOGIN PAGE
  useEffect(() => {
    const savedTheme = localStorage.getItem('iplx11-theme') || 'dark'

    document.body.classList.remove('dark-theme', 'light-theme')
    document.body.classList.add(`${savedTheme}-theme`)
  }, [])

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showSuccess, setShowSuccess] = useState(false)

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const result = await loginAdmin(username.trim(), password)

      setLoading(false)

      if (result.success) {
        setShowSuccess(true)

        setTimeout(() => {
          navigate('/admin', { replace: true })
        }, 2000)
      } else {
        setError(result.message)
      }
    } catch (error) {
      setLoading(false)
      setError('Something went wrong. Please try again.')
    }
  }

  return (
    <div className="admin-login-page">

      <div className="admin-login-card">

        <div className="admin-login-logo">
          IPLX<span>11</span>
        </div>

        <p className="admin-login-label">
          ADMIN CONTROL PANEL
        </p>

        <h1>Welcome Back</h1>

        <p className="admin-login-description">
          Login to access your admin dashboard.
        </p>

        <form onSubmit={handleLogin}>

          <label>Username</label>

          <input
            type="text"
            placeholder="Enter your username"
            value={username}
            onChange={e => {
              setUsername(e.target.value)
              setError('')
            }}
            required
          />

          <label>Password</label>

          <div className="auth-password-wrapper">

            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Enter your password"
              value={password}
              onChange={e => {
                setPassword(e.target.value)
                setError('')
              }}
              required
            />

            <button
              type="button"
              className="auth-password-toggle"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              <FontAwesomeIcon
                icon={showPassword ? faEyeSlash : faEye}
              />
            </button>

          </div>

          <div className="admin-forgot-link">
            <Link to="/forgot-password">
              Forgot Password?
            </Link>
          </div>

          {error && (
            <p className="admin-login-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="admin-login-btn"
            disabled={loading || showSuccess}
          >
            {loading ? 'Checking...' : 'Login to Dashboard →'}
          </button>

        </form>

        <p className="admin-login-footer">
          Don't have an account?{' '}
          <Link to="/register">Register</Link>
        </p>

      </div>

      {showSuccess && (
        <div className="admin-callback-page">

          <div className="admin-callback-card">

            <div className="admin-callback-icon success">
              ✓
            </div>

            <h2>
              Admin Login Successful!
            </h2>

            <p className="admin-callback-description">
              Your account has been verified successfully.
            </p>

            <div className="admin-callback-progress">
              <div className="admin-callback-progress-bar completed" />
            </div>

            <span className="admin-callback-status">
              Redirecting to Admin Dashboard...
            </span>

          </div>

        </div>
      )}

    </div>
  )
}

export default Login