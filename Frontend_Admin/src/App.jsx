import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'

import AdminAuthCallback from './pages/AdminAuthCallback'
import Admin from './pages/Admin'
import ManagePlayers from './pages/ManagePlayers'
import Teams from './pages/Teams'
import Matches from './pages/Matches'
import Compare from './pages/Compare'
import IPL2027 from './pages/IPL2027'
import Settings from './pages/Settings'

import DashboardLayout from './layouts/DashboardLayout'
import ProtectedRoute from './components/ProtectedRoute'

function RedirectToUserLogin() {
  useEffect(() => {
    window.location.replace('http://localhost:5173/login')
  }, [])

  return null
}

function App() {
  return (
    <Routes>
      <Route
        path="/admin-auth-callback"
        element={<AdminAuthCallback />}
      />

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin" element={<Admin />} />
          <Route path="/manage-players" element={<ManagePlayers />} />
          <Route path="/teams" element={<Teams />} />
          <Route path="/matches" element={<Matches />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/auction" element={<IPL2027 />} />
          <Route path="/settings" element={<Settings />} />
        </Route>
      </Route>

      <Route path="/" element={<RedirectToUserLogin />} />

      <Route path="*" element={<RedirectToUserLogin />} />
    </Routes>
  )
}

export default App