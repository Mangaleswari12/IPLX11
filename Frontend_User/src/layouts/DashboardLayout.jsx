import { useState, useEffect } from 'react'
import { Outlet, useLocation, Navigate } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faSun, faMoon } from '@fortawesome/free-solid-svg-icons'

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const location = useLocation()

  const [theme, setTheme] = useState(
    localStorage.getItem('iplx11-theme') || 'dark'
  )

  useEffect(() => {
    document.body.className = theme + '-theme'
    localStorage.setItem('iplx11-theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(current =>
      current === 'dark' ? 'light' : 'dark'
    )
  }

  // GET CURRENT USER FROM SESSION
  let currentUser = null

  const storedUser = sessionStorage.getItem(
    'heli7-current-user'
  )

  try {
    currentUser = storedUser ? JSON.parse(storedUser) : null

    if (!currentUser || !currentUser.id) {
      currentUser = null
    }
  } catch {
    currentUser = null
    sessionStorage.removeItem('heli7-current-user')
  }

  // AUTHENTICATION PAGES
  const isAuthPage = [
    '/login',
    '/register',
    '/forgot-password'
  ].includes(location.pathname)

  // CHECK USER ROLE
  const role = (
    currentUser?.role ||
    currentUser?.userType ||
    currentUser?.accountType ||
    'user'
  ).toLowerCase()

  const isAdmin = role === 'admin'

  // PREVENT GUEST ACCESS
  if (!currentUser && !isAuthPage) {
    return <Navigate to="/login" replace />
  }

  // PREVENT LOGGED-IN USERS FROM AUTH PAGES
  if (currentUser && isAuthPage) {
    return <Navigate to="/" replace />
  }

  // ADMIN PAGE PROTECTION
  const isAdminPage = [
    '/admin',
    '/manage-players'
  ].includes(location.pathname)

  if (currentUser && isAdminPage && !isAdmin) {
    return <Navigate to="/" replace />
  }

  // AUTH PAGES
  if (isAuthPage) {
    return (
      <div className={`auth-page ${theme}-theme`}>
        <Outlet />
      </div>
    )
  }

  return (
    <div className={`dashboard-layout ${theme}-theme`}>
      <Sidebar
        sidebarOpen={sidebarOpen}
        closeSidebar={() => setSidebarOpen(false)}
      />

      <main className="main-content">
        <header className="topbar">
          <button
            className="menu-toggle"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            type="button"
          >
            ☰
          </button>

          <h2>
            IPLX<span>11</span>
          </h2>
{/* 
          <button
            className="theme-icon"
            onClick={toggleTheme}
            title="Change Theme"
            type="button"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button> */}
          <button
  className="theme-icon"
  onClick={toggleTheme}
  title="Change Theme"
  type="button"
>
  <FontAwesomeIcon icon={theme === 'dark' ? faSun : faMoon} />
</button>
        </header>

        <Outlet />
      </main>
    </div>
  )
}

export default DashboardLayout