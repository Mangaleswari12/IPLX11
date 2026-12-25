import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBaseballBatBall,
  faEye,
  faEyeSlash
} from '@fortawesome/free-solid-svg-icons'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function Register() {
  const navigate = useNavigate()

  const [form, setForm] = useState({
    name: '',
    email: '',
    username: '',
    password: '',
    confirmPassword: ''
  })

  const [otp, setOtp] = useState('')
  const [otpSent, setOtpSent] = useState(false)

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })

    setError('')
    setSuccess('')
  }

  // STEP 1: Send registration OTP
  const handleRegister = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match!')
      return
    }

    if (form.password.length < 6) {
      setError('Password must contain at least 6 characters!')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${API}/register/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: form.name.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(
          typeof data.detail === 'string'
            ? data.detail
            : 'Unable to send OTP!'
        )
        return
      }

      setOtpSent(true)
      setSuccess('OTP sent successfully! Please check your email.')

    } catch (error) {
      console.error('Registration OTP Error:', error)
      setError('Backend connection failed. Please try again!')
    } finally {
      setLoading(false)
    }
  }

  // STEP 2: Verify OTP and create account
  const handleVerifyOTP = async (e) => {
    e.preventDefault()

    setError('')
    setSuccess('')

    if (!/^\d{6}$/.test(otp)) {
      setError('Please enter a valid 6-digit OTP!')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(`${API}/register/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: form.email.trim(),
          otp: otp.trim()
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(
          typeof data.detail === 'string'
            ? data.detail
            : 'OTP verification failed!'
        )
        return
      }

      setSuccess('Email verified! Registration successful. Redirecting to Login...')

      // Temporary details for immediate login only
      sessionStorage.setItem(
        'iplx11-new-registration',
        JSON.stringify({
          username: form.username.trim(),
          password: form.password
        })
      )

      setTimeout(() => {
        navigate('/login', { replace: true })
      }, 1500)

    } catch (error) {
      console.error('OTP Verification Error:', error)
      setError('Backend connection failed. Please try again!')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-content">
      <div className="auth-modal">

        <Link to="/" className="auth-logo">
          IPLX<span>11</span>
        </Link>

        <div className="auth-heading">
          <div className="auth-icon">
            <FontAwesomeIcon icon={faBaseballBatBall} />
          </div>

          <h2>{otpSent ? 'Verify Email' : 'Create Account'}</h2>

          <p>
            {otpSent
              ? 'Enter the OTP sent to your email address'
              : 'Join IPLX11 and explore the world of IPL'}
          </p>
        </div>

        {!otpSent ? (
          <form onSubmit={handleRegister}>

            <div className="auth-form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-form-group">
              <label>Username</label>
              <input
                type="text"
                name="username"
                placeholder="Choose a username"
                value={form.username}
                onChange={handleChange}
                required
              />
            </div>

            <div className="auth-form-group">
              <label>Password</label>

              <div className="auth-password-wrapper">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Create a password"
                  value={form.password}
                  onChange={handleChange}
                  minLength="6"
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
            </div>

            <div className="auth-form-group">
              <label>Confirm Password</label>

              <div className="auth-password-wrapper">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  minLength="6"
                  required
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  <FontAwesomeIcon
                    icon={showConfirmPassword ? faEyeSlash : faEye}
                  />
                </button>
              </div>
            </div>

            {error && <div className="auth-error">{error}</div>}
            {success && <div className="auth-success">{success}</div>}

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? 'SENDING OTP...' : 'CREATE ACCOUNT'}
            </button>

          </form>
        ) : (
          <form onSubmit={handleVerifyOTP}>

            <div className="auth-form-group">
              <label>Email Address</label>
              <input
                type="email"
                value={form.email}
                readOnly
              />
            </div>

            <div className="auth-form-group">
              <label>Enter 6-Digit OTP</label>
              <input
                type="text"
                inputMode="numeric"
                maxLength="6"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => {
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                  setError('')
                }}
                required
              />
            </div>

            {error && <div className="auth-error">{error}</div>}
            {success && <div className="auth-success">{success}</div>}

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={loading}
            >
              {loading ? 'VERIFYING...' : 'VERIFY OTP'}
            </button>

            <button
              type="button"
              className="auth-submit-btn"
              style={{ marginTop: '10px' }}
              disabled={loading}
              onClick={() => {
                setOtpSent(false)
                setOtp('')
                setError('')
                setSuccess('')
              }}
            >
              BACK TO REGISTER
            </button>

          </form>
        )}

        <div className="auth-switch">
          Already have an account?
          <Link to="/login">Login</Link>
        </div>

        <Link to="/" className="auth-back">
          ← Back to IPLX11
        </Link>

      </div>
    </div>
  )
}

export default Register