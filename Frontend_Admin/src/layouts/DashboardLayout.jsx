
import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('iplx11-theme') || 'dark'
  })

  // APPLY THEME
  useEffect(() => {
    document.body.classList.remove('dark-theme', 'light-theme')
    document.body.classList.add(`${theme}-theme`)

    localStorage.setItem('iplx11-theme', theme)
  }, [theme])

  // CHANGE THEME
  const toggleTheme = () => {
    setTheme(current =>
      current === 'dark' ? 'light' : 'dark'
    )
  }

  // CLOSE SIDEBAR
  const closeSidebar = () => {
    setSidebarOpen(false)
  }

  return (
    <div className={`dashboard-layout ${theme}-theme`}>

      <Sidebar
        sidebarOpen={sidebarOpen}
        closeSidebar={closeSidebar}
      />

      <main className="main-content">

        {/* TOPBAR */}
        <header className="topbar">

          <button
            className="menu-toggle"
            onClick={() => setSidebarOpen(current => !current)}
            type="button"
            aria-label="Toggle sidebar"
          >
            ☰
          </button>

          <h2>
            IPLX<span>11</span>
          </h2>

          <button
            className="theme-icon"
            onClick={toggleTheme}
            title="Change Theme"
            type="button"
            aria-label="Change theme"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>

        </header>

        {/* PAGE CONTENT */}
        <Outlet />

      </main>

    </div>
  )
}

export default DashboardLayout
