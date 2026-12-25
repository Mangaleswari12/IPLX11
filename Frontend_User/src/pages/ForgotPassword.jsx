
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faLock,
  faEnvelope,
  faShieldHalved,
  faEye,
  faEyeSlash,
  faPaperPlane,
  faCheck,
  faArrowLeft,
  faKey
} from '@fortawesome/free-solid-svg-icons'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function ForgotPassword() {
  const navigate = useNavigate()

  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [resetToken, setResetToken] = useState('')

  const [step, setStep] = useState(1)
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')

  // COMMON MESSAGE FUNCTION
  const showMessage = (text, type) => {
    setMessage(text)
    setMessageType(type)
  }

  // STEP 1: SEND OTP
  const handleSendOTP = async (e) => {
    e.preventDefault()

    setMessage('')
    setLoading(true)

    try {
     const response = await fetch(API + '/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email.trim()
        })
      })

      const data = await response.json()

      if (!response.ok) {
        showMessage(data.detail || 'Unable to send OTP!', 'error')
        return
      }

      setStep(2)

      showMessage(
        data.message || 'If the email is registered, an OTP will be sent.',
        'success'
      )

    } catch (error) {
      console.error('Send OTP Error:', error)
      showMessage('Backend connection failed!', 'error')
    } finally {
      setLoading(false)
    }
  }

  // STEP 2: VERIFY OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault()

    setMessage('')
    setLoading(true)

    try {
      const response = await fetch(API + '/verify-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email.trim(),
          otp: otp.trim()
        })
      })

      const data = await response.json()

      if (!response.ok) {
        showMessage(data.detail || 'Invalid OTP!', 'error')
        return
      }

      if (!data.reset_token) {
        showMessage('Reset token not received. Please try again.', 'error')
        return
      }

      setResetToken(data.reset_token)
      setStep(3)

      showMessage('OTP verified successfully!', 'success')

    } catch (error) {
      console.error('Verify OTP Error:', error)
      showMessage('Backend connection failed!', 'error')
    } finally {
      setLoading(false)
    }
  }

  // STEP 3: RESET PASSWORD
  const handleResetPassword = async (e) => {
    e.preventDefault()

    setMessage('')

    if (password !== confirmPassword) {
      showMessage('Passwords do not match!', 'error')
      return
    }

    if (password.length < 6) {
      showMessage('Password must contain at least 6 characters!', 'error')
      return
    }

    if (!resetToken) {
      showMessage('Invalid reset session. Please verify OTP again.', 'error')
      return
    }

    setLoading(true)

    try {
      const response = await fetch(API + '/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          email: email.trim(),
          reset_token: resetToken,
          password: password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        showMessage(data.detail || 'Password reset failed!', 'error')
        return
      }

      setResetToken('')
      setPassword('')
      setConfirmPassword('')

      showMessage(
        'Password changed successfully! Redirecting to Login...',
        'success'
      )

      setTimeout(() => {
        navigate('/login', { replace: true })
      }, 2000)

    } catch (error) {
      console.error('Reset Password Error:', error)
      showMessage('Backend connection failed!', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="admin-page">
      <div className="admin-form-card">

        <h2>
          <FontAwesomeIcon icon={faLock} /> FORGOT PASSWORD
        </h2>

        <p>Reset your IPLX11 account password.</p>

        {/* STEP 1: EMAIL */}
        {step === 1 && (
          <form onSubmit={handleSendOTP}>

            <div className="admin-form-grid">

              <input
                type="email"
                placeholder="Registered Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

            </div>

            {message && (
              <div className={`forgot-message ${messageType}`}>
                {message}
              </div>
            )}

            <button
              type="submit"
              className="admin-submit-btn"
              disabled={loading}
            >
              <FontAwesomeIcon icon={faPaperPlane} />
              {' '}
              {loading ? 'SENDING OTP...' : 'SEND OTP'}
            </button>

          </form>
        )}

        {/* STEP 2: OTP VERIFICATION */}
        {step === 2 && (
          <form onSubmit={handleVerifyOTP}>

            <p>
              <FontAwesomeIcon icon={faShieldHalved} />{' '}
              Enter the 6-digit OTP sent to your registered email.
            </p>

            <div className="admin-form-grid">

              <input
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
                }
                maxLength="6"
                inputMode="numeric"
                required
              />

            </div>

            {message && (
              <div className={`forgot-message ${messageType}`}>
                {message}
              </div>
            )}

            <button
              type="submit"
              className="admin-submit-btn"
              disabled={loading || otp.length !== 6}
            >
              <FontAwesomeIcon icon={faCheck} />
              {' '}
              {loading ? 'VERIFYING...' : 'VERIFY OTP'}
            </button>

            <button
              type="button"
              className="admin-submit-btn"
              style={{ marginTop: '10px' }}
              onClick={() => {
                setStep(1)
                setOtp('')
                setResetToken('')
                setMessage('')
              }}
            >
              <FontAwesomeIcon icon={faArrowLeft} />
              {' '}
              CHANGE EMAIL
            </button>

          </form>
        )}

        {/* STEP 3: NEW PASSWORD */}
        {step === 3 && (
          <form onSubmit={handleResetPassword}>

            <div className="admin-form-grid">

              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="New Password"
                minLength="6"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Confirm New Password"
                minLength="6"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />

            </div>

            <label className="show-password-option">

              <input
                type="checkbox"
                checked={showPassword}
                onChange={() => setShowPassword(!showPassword)}
              />

              <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
              {' '}
              Show Password

            </label>

            {message && (
              <div className={`forgot-message ${messageType}`}>
                {message}
              </div>
            )}

            <button
              type="submit"
              className="admin-submit-btn"
              disabled={loading}
            >
              <FontAwesomeIcon icon={faKey} />
              {' '}
              {loading ? 'RESETTING...' : 'RESET PASSWORD'}
            </button>

          </form>
        )}

        <p style={{ marginTop: '20px' }}>
          Remember your password? <Link to="/login">Login</Link>
        </p>

      </div>
    </div>
  )
}

export default ForgotPassword
