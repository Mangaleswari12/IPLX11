// import { useState, useEffect } from 'react'
// import { Link, useNavigate } from 'react-router-dom'
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import {
//   faBaseballBatBall,
//   faEye,
//   faEyeSlash
// } from '@fortawesome/free-solid-svg-icons'

// const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'
// const ADMIN_URL = import.meta.env.VITE_ADMIN_URL || 'http://localhost:5174'

// function Login() {
//   const navigate = useNavigate()

//   const [username, setUsername] = useState('')
//   const [password, setPassword] = useState('')
//   const [showPassword, setShowPassword] = useState(false)
//   const [error, setError] = useState('')
//   const [loading, setLoading] = useState(false)

//   useEffect(() => {
//     const savedRegistration = sessionStorage.getItem(
//       'iplx11-new-registration'
//     )

//     if (savedRegistration) {
//       try {
//         const registeredUser = JSON.parse(savedRegistration)

//         setUsername(registeredUser.username || '')
//         setPassword(registeredUser.password || '')

//       } catch {
//         console.error('Registration details could not be loaded')
//       }

//       sessionStorage.removeItem('iplx11-new-registration')
//     }
//   }, [])

//   // COMMON ADMIN + USER LOGIN

//   const handleLogin = async (e) => {
//     e.preventDefault()

//     setError('')
//     setLoading(true)

//     try {
//       const response = await fetch(`${API}/login`, {
//         method: 'POST',
//         headers: {
//           'Content-Type': 'application/json'
//         },
//         body: JSON.stringify({
//           username: username.trim(),
//           password: password
//         })
//       })

//       const data = await response.json()

//       if (!response.ok) {
//         setError(
//           data.detail || 'Invalid Username or Password. Please try again.'
//         )
//         return
//       }

//       const validUser = data.user
//       const role = validUser?.role?.toLowerCase()

//       if (!validUser || !['admin', 'user'].includes(role)) {
//         setError('Invalid account role. Please contact administrator.')
//         return
//       }

//       // ADMIN LOGIN

//       if (role === 'admin') {
//         if (!data.handoff_code) {
//           setError('Admin authentication failed. Please try again.')
//           return
//         }

//         sessionStorage.removeItem('heli7-current-user')
//         sessionStorage.removeItem('iplx11-user-token')
//         sessionStorage.removeItem('iplx11-access-token')

//         window.location.href =
//           `${ADMIN_URL}/admin-auth-callback?code=${encodeURIComponent(data.handoff_code)}`

//         return
//       }

//       // NORMAL USER LOGIN

//       if (role === 'user') {
//         if (!data.access_token) {
//           setError('User authentication failed. Please try again.')
//           return
//         }

//         const loggedInUser = {
//           id: validUser.id,
//           name: validUser.name || validUser.username,
//           username: validUser.username,
//           email: validUser.email,
//           role: role
//         }

//         sessionStorage.setItem(
//           'heli7-current-user',
//           JSON.stringify(loggedInUser)
//         )

//         sessionStorage.setItem(
//           'iplx11-user-token',
//           data.access_token
//         )

//         sessionStorage.removeItem('iplx11-access-token')

//         navigate('/', { replace: true })
//       }

//     } catch (error) {
//       console.error('Login Error:', error)
//       setError('Backend connection failed. Please try again!')
//     } finally {
//       setLoading(false)
//     }
//   }

//   return (
//     <div className="auth-content">

//       <div className="auth-modal">

//         <Link to="/" className="auth-logo">
//           IPLX<span>11</span>
//         </Link>

//         <div className="auth-heading">

//           <div className="auth-icon">
//             <FontAwesomeIcon icon={faBaseballBatBall} />
//           </div>

//           <h2>Welcome Back!</h2>

//           <p>
//             Login to your IPLX11 account
//           </p>

//         </div>

//         <form onSubmit={handleLogin} autoComplete="on">

//           <div className="auth-form-group">

//             <label>Username</label>

//             <input
//               type="text"
//               name="username"
//               placeholder="Enter your username"
//               value={username}
//               autoComplete="username"
//               onChange={(e) => {
//                 setUsername(e.target.value)
//                 setError('')
//               }}
//               required
//             />

//           </div>

//           <div className="auth-form-group">

//             <label>Password</label>

//             <div className="auth-password-wrapper">

//               <input
//                 type={showPassword ? 'text' : 'password'}
//                 name="password"
//                 placeholder="Enter your password"
//                 value={password}
//                 autoComplete="current-password"
//                 onChange={(e) => {
//                   setPassword(e.target.value)
//                   setError('')
//                 }}
//                 required
//               />

//               <button
//                 type="button"
//                 className="auth-password-toggle"
//                 onClick={() => setShowPassword(!showPassword)}
//                 aria-label={showPassword ? 'Hide password' : 'Show password'}
//               >
//                 <FontAwesomeIcon
//                   icon={showPassword ? faEyeSlash : faEye}
//                 />
//               </button>

//             </div>

//           </div>

//           <div className="auth-forgot">
//             <Link to="/forgot-password">
//               Forgot Password?
//             </Link>
//           </div>

//           {error && (
//             <div className="auth-error">
//               {error}
//             </div>
//           )}

//           <button
//             type="submit"
//             className="auth-submit-btn"
//             disabled={loading}
//           >
//             {loading ? 'LOGGING IN...' : 'LOGIN'}
//           </button>

//         </form>

//         <div className="auth-switch">
//           Don't have an account?
//           <Link to="/register">
//             Create Account
//           </Link>
//         </div>

//         <Link to="/" className="auth-back">
//           ← Back to IPLX11
//         </Link>

//       </div>

//     </div>
//   )
// }

// export default Login

import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBaseballBatBall,
  faEye,
  faEyeSlash
} from '@fortawesome/free-solid-svg-icons'

const API = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function Login() {
  const navigate = useNavigate()

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const savedRegistration = sessionStorage.getItem(
      'iplx11-new-registration'
    )

    if (savedRegistration) {
      try {
        const registeredUser = JSON.parse(savedRegistration)

        setUsername(registeredUser.username || '')
        setPassword(registeredUser.password || '')

      } catch {
        console.error('Registration details could not be loaded')
      }

      sessionStorage.removeItem('iplx11-new-registration')
    }
  }, [])

  const handleLogin = async (e) => {
    e.preventDefault()

    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: username.trim(),
          password: password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setError(
          data.detail || 'Invalid Username or Password. Please try again.'
        )
        return
      }

      const validUser = data.user
      const role = validUser?.role?.toLowerCase()

      if (!validUser || !['admin', 'user'].includes(role)) {
        setError('Invalid account role. Please contact administrator.')
        return
      }

      // ADMIN LOGIN

      if (role === 'admin') {
        if (!data.handoff_code) {
          setError('Admin authentication failed. Please try again.')
          return
        }

        sessionStorage.removeItem('heli7-current-user')
        sessionStorage.removeItem('iplx11-user-token')
        sessionStorage.removeItem('iplx11-access-token')

        window.location.href =
          `${window.location.origin}/admin/admin-auth-callback?code=${encodeURIComponent(data.handoff_code)}`

        return
      }

      // NORMAL USER LOGIN

      if (role === 'user') {
        if (!data.access_token) {
          setError('User authentication failed. Please try again.')
          return
        }

        const loggedInUser = {
          id: validUser.id,
          name: validUser.name || validUser.username,
          username: validUser.username,
          email: validUser.email,
          role: role
        }

        sessionStorage.setItem(
          'heli7-current-user',
          JSON.stringify(loggedInUser)
        )

        sessionStorage.setItem(
          'iplx11-user-token',
          data.access_token
        )

        sessionStorage.removeItem('iplx11-access-token')

        navigate('/', { replace: true })
      }

    } catch (error) {
      console.error('Login Error:', error)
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

          <h2>Welcome Back!</h2>

          <p>
            Login to your IPLX11 account
          </p>

        </div>

        <form onSubmit={handleLogin} autoComplete="on">

          <div className="auth-form-group">

            <label>Username</label>

            <input
              type="text"
              name="username"
              placeholder="Enter your username"
              value={username}
              autoComplete="username"
              onChange={(e) => {
                setUsername(e.target.value)
                setError('')
              }}
              required
            />

          </div>

          <div className="auth-form-group">

            <label>Password</label>

            <div className="auth-password-wrapper">

              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Enter your password"
                value={password}
                autoComplete="current-password"
                onChange={(e) => {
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

          </div>

          <div className="auth-forgot">
            <Link to="/forgot-password">
              Forgot Password?
            </Link>
          </div>

          {error && (
            <div className="auth-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="auth-submit-btn"
            disabled={loading}
          >
            {loading ? 'LOGGING IN...' : 'LOGIN'}
          </button>

        </form>

        <div className="auth-switch">
          Don't have an account?
          <Link to="/register">
            Create Account
          </Link>
        </div>

        <Link to="/" className="auth-back">
          ← Back to IPLX11
        </Link>

      </div>

    </div>
  )
}

export default Login