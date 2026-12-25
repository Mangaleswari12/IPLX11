import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import { logoutAdmin } from '../data/auth'

function Sidebar({ sidebarOpen, closeSidebar }) {
  const navigate = useNavigate()
  const [showLogout, setShowLogout] = useState(false)

  const adminMenu = [
    { name: 'Dashboard', path: '/admin', icon: '📊' },
    { name: 'Manage Players', path: '/manage-players', icon: '🏏' },
    { name: 'Manage Teams', path: '/teams', icon: '🏆' },
    { name: 'Match Center', path: '/matches', icon: '📅' },
    { name: 'Player Comparison', path: '/compare', icon: '⚔️' },
    { name: 'Auction Management', path: '/auction', icon: '🔨' },
    { name: 'Manage Users', path: '/admin#admin-users', icon: '👥' },
    { name: 'Settings', path: '/settings', icon: '⚙️' },
  ]

  const handleLogout = () => {
    setShowLogout(true)
  }

  const cancelLogout = () => {
    setShowLogout(false)
  }

 const confirmLogout = () => {
  setShowLogout(false)
  closeSidebar()
 logoutAdmin()
window.location.href = 'http://localhost:5173/login'
}

  return (
    <>
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>

        <div className="sidebar-logo">
          IPLX<span>11</span>
        </div>

        <p className="menu-title">ADMIN MENU</p>

        <nav>
          {adminMenu.map((item) => (
            <NavLink
              to={item.path}
              key={item.name}
              onClick={closeSidebar}
              className="sidebar-link"
            >
              <span>{item.icon}</span>
              {item.name}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-logout">
          <button
            onClick={handleLogout}
            className="sidebar-link"
            type="button"
          >
            <span>🚪</span>
            Logout
          </button>
        </div>

      </aside>

      {showLogout && (
        <div
          className="logout-modal-overlay"
          onClick={cancelLogout}
        >
          <div
            className="logout-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="logout-icon">🚪</div>

            <h2>Logout Confirmation</h2>

            <p>Are you sure you want to logout from IPLX11?</p>

            <div className="logout-modal-buttons">
              <button
                className="logout-cancel"
                onClick={cancelLogout}
                type="button"
              >
                No, Stay
              </button>

              <button
                className="logout-confirm"
                onClick={confirmLogout}
                type="button"
              >
                Yes, Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Sidebar