import { useState, useEffect } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'

function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)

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

          <button
            className="theme-icon"
            onClick={toggleTheme}
            title="Change Theme"
            type="button"
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </header>

        <Outlet />
      </main>
    </div>
  )
}

export default DashboardLayout