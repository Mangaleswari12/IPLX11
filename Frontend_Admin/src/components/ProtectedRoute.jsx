// import { Navigate, Outlet } from 'react-router-dom'
// import { isAdminLoggedIn } from '../data/auth'

// function ProtectedRoute() {
//   if (!isAdminLoggedIn()) {
//     window.location.href = 'http://localhost:5173/login'
//     return null
//   }

//   return <Outlet />
// }

// export default ProtectedRoute

import { Navigate, Outlet } from 'react-router-dom'
import { isAdminLoggedIn } from '../data/auth'

function ProtectedRoute() {
  if (!isAdminLoggedIn()) {
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}

export default ProtectedRoute