import { Routes, Route, Navigate } from 'react-router-dom'

import Home from './pages/Home'
import Players from './pages/Players'
import PlayerProfile from './pages/playerProfile'
import Teams from './pages/Teams'
import TeamDetails from './pages/TeamDetails'
import Matches from './pages/Matches'
import Compare from './pages/Compare'
import FanZone from './pages/FanZone'

import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'

import UserProfile from './pages/UserProfile'

import DashboardLayout from './layouts/DashboardLayout'
import IPL2027 from './pages/IPL2027'

// CHECK USER LOGIN
function isUserLoggedIn() {
  try {
    const user = JSON.parse(
      sessionStorage.getItem('heli7-current-user') || 'null'
    )

    const token = sessionStorage.getItem('iplx11-user-token')

    return Boolean(
      user &&
      user.id &&
      user.role === 'user' &&
      token
    )
  } catch {
    return false
  }
}

// PROTECTED ROUTE
function ProtectedRoute({ children }) {
  if (!isUserLoggedIn()) {
    return <Navigate to="/login" replace />
  }

  return children
}

function App() {
  return (
    <Routes>

      {/* PUBLIC AUTH PAGES */}

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />

      {/* LOGIN REQUIRED PAGES */}

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >

        <Route path="/" element={<Home />} />

        <Route path="/players" element={<Players />} />
        <Route path="/players/:id" element={<PlayerProfile />} />

        <Route path="/teams" element={<Teams />} />
        <Route path="/teams/:id" element={<TeamDetails />} />

        <Route path="/matches" element={<Matches />} />
        <Route path="/compare" element={<Compare />} />
        <Route path="/fan-zone" element={<FanZone />} />
        <Route path="/ipl-2027" element={<IPL2027 />} />

        <Route path="/profile" element={<UserProfile />} />

      </Route>

      {/* INVALID URL */}

      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  )
}

export default App