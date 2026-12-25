// import { useEffect, useRef, useState } from 'react'
// import { useNavigate } from 'react-router-dom'
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import {
//   faBaseballBatBall,
//   faCircleCheck,
//   faCircleExclamation
// } from '@fortawesome/free-solid-svg-icons'

// function AdminAuthCallback() {
//   const navigate = useNavigate()
//   const started = useRef(false)

//   const [error, setError] = useState('')
//   const [success, setSuccess] = useState(false)

//   useEffect(() => {
//     if (started.current) return
//     started.current = true

//     const params = new URLSearchParams(window.location.search)
//     const code = params.get('code')

//     window.history.replaceState(
//       {},
//       document.title,
//       '/admin-auth-callback'
//     )

//     const exchangeCode = async () => {
//       if (!code) {
//         setError('Admin login code is missing. Please login again.')
//         return
//       }

//       try {
//         const response = await fetch(
//           `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/admin-login-handoff/exchange`,
//           {
//             method: 'POST',
//             headers: {
//               'Content-Type': 'application/json'
//             },
//             body: JSON.stringify({ code })
//           }
//         )

//         const data = await response.json()

//         if (!response.ok) {
//           setError(data.detail || 'Admin authentication failed.')
//           return
//         }

//         if (
//           !data.access_token ||
//           data.user?.role?.toLowerCase() !== 'admin'
//         ) {
//           setError('Invalid admin authentication. Please login again.')
//           return
//         }

//         sessionStorage.setItem(
//           'iplx11-admin-logged-in',
//           'true'
//         )

//         sessionStorage.setItem(
//           'iplx11-current-admin',
//           JSON.stringify(data.user)
//         )

//         sessionStorage.setItem(
//           'iplx11-admin-token',
//           data.access_token
//         )

//         setSuccess(true)

//         setTimeout(() => {
//           navigate('/admin', { replace: true })
//         }, 2000)

//       } catch (error) {
//         console.error('Admin authentication error:', error)
//         setError('Backend connection failed. Please try again.')
//       }
//     }

//     exchangeCode()
//   }, [navigate])

//   return (
//     <div className="admin-callback-page">
//       <div className="admin-callback-card">

//         <div
//           className={`admin-callback-icon ${
//             success ? 'success' : error ? 'failed' : 'loading'
//           }`}
//         >
//           {error ? (
//             <FontAwesomeIcon icon={faCircleExclamation} />
//           ) : success ? (
//             <FontAwesomeIcon icon={faCircleCheck} />
//           ) : (
//             <FontAwesomeIcon icon={faBaseballBatBall} />
//           )}
//         </div>

//         <h2>
//           {error
//             ? 'Login Failed'
//             : success
//               ? 'Admin Login Successful!'
//               : 'Verifying Admin Login'}
//         </h2>

//         <p className="admin-callback-description">
//           {error
//             ? error
//             : success
//               ? 'Your account has been verified successfully.'
//               : 'Please wait while we securely verify your account.'}
//         </p>

//         {!error && (
//           <>
//             <div className="admin-callback-progress">
//               <div
//                 className={`admin-callback-progress-bar ${
//                   success ? 'completed' : ''
//                 }`}
//               />
//             </div>

//             <span className="admin-callback-status">
//               {success
//                 ? 'Redirecting to Admin Dashboard...'
//                 : 'VERIFYING YOUR ACCOUNT'}
//             </span>
//           </>
//         )}

//         {error && (
//           <a
//             href={`${import.meta.env.VITE_USER_URL || 'http://localhost:5173'}/login`}
//             className="admin-callback-button"
//           >
//             BACK TO LOGIN
//           </a>
//         )}

//       </div>
//     </div>
//   )
// }

// export default AdminAuthCallback

import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBaseballBatBall,
  faCircleCheck,
  faCircleExclamation
} from '@fortawesome/free-solid-svg-icons'

function AdminAuthCallback() {
  const navigate = useNavigate()
  const started = useRef(false)

  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    if (started.current) return
    started.current = true

    const params = new URLSearchParams(window.location.search)
    const code = params.get('code')

    window.history.replaceState(
      {},
      document.title,
      '/admin/admin-auth-callback'
    )

    const exchangeCode = async () => {
      if (!code) {
        setError('Admin login code is missing. Please login again.')
        return
      }

      try {
        const response = await fetch(
          `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/admin-login-handoff/exchange`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ code })
          }
        )

        const data = await response.json()

        if (!response.ok) {
          setError(data.detail || 'Admin authentication failed.')
          return
        }

        if (
          !data.access_token ||
          data.user?.role?.toLowerCase() !== 'admin'
        ) {
          setError('Invalid admin authentication. Please login again.')
          return
        }

        sessionStorage.setItem('iplx11-admin-logged-in', 'true')
        sessionStorage.setItem('iplx11-current-admin', JSON.stringify(data.user))
        sessionStorage.setItem('iplx11-admin-token', data.access_token)

        setSuccess(true)

        setTimeout(() => {
          navigate('/admin', { replace: true })
        }, 2000)

      } catch (error) {
        console.error('Admin authentication error:', error)
        setError('Backend connection failed. Please try again.')
      }
    }

    exchangeCode()
  }, [navigate])

  return (
    <div className="admin-callback-page">
      <div className="admin-callback-card">

        <div
          className={`admin-callback-icon ${
            success ? 'success' : error ? 'failed' : 'loading'
          }`}
        >
          {error ? (
            <FontAwesomeIcon icon={faCircleExclamation} />
          ) : success ? (
            <FontAwesomeIcon icon={faCircleCheck} />
          ) : (
            <FontAwesomeIcon icon={faBaseballBatBall} />
          )}
        </div>

        <h2>
          {error
            ? 'Login Failed'
            : success
              ? 'Admin Login Successful!'
              : 'Verifying Admin Login'}
        </h2>

        <p className="admin-callback-description">
          {error
            ? error
            : success
              ? 'Your account has been verified successfully.'
              : 'Please wait while we securely verify your account.'}
        </p>

        {!error && (
          <>
            <div className="admin-callback-progress">
              <div
                className={`admin-callback-progress-bar ${
                  success ? 'completed' : ''
                }`}
              />
            </div>

            <span className="admin-callback-status">
              {success
                ? 'Redirecting to Admin Dashboard...'
                : 'VERIFYING YOUR ACCOUNT'}
            </span>
          </>
        )}

        {error && (
          <a
            href="/login"
            className="admin-callback-button"
          >
            BACK TO LOGIN
          </a>
        )}

      </div>
    </div>
  )
}

export default AdminAuthCallback