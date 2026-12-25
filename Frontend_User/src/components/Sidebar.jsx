import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { Calendar, CircleUser, Flame, House, LayoutDashboard, RefreshCw, Swords, Trophy, User, UserPen, Users } from 'lucide-react'

function Sidebar({ sidebarOpen, closeSidebar }) {
  const navigate = useNavigate()
  const [showLogout, setShowLogout] = useState(false)

  // GET REGISTERED USERS
  let users = []

  try {
    users = JSON.parse(
      localStorage.getItem('heli7-users') || '[]'
    )
  } catch {
    users = []
  }

  // GET CURRENT USER
  const storedUser = sessionStorage.getItem('heli7-current-user')

  let currentUser = null

  if (storedUser) {
    try {
      const parsedUser = JSON.parse(storedUser)

      if (typeof parsedUser === 'object' && parsedUser !== null) {
        currentUser = parsedUser
      } else {
        currentUser = users.find(user =>
          user.email === parsedUser ||
          user.username === parsedUser
        )
      }
    } catch {
      currentUser = users.find(user =>
        user.email === storedUser ||
        user.username === storedUser
      )
    }
  }

  // CHECK USER ROLE
  const role = (
    currentUser?.role ||
    currentUser?.userType ||
    currentUser?.accountType ||
    'user'
  ).toLowerCase()

  const isAdmin = role === 'admin'

    // USER MENU
  const userMenu = [
    { name: 'Home', path: '/', icon: House },
    { name: 'Players', path: '/players', icon: User },
    { name: 'Teams', path: '/teams', icon: Trophy },
    { name: 'Matches', path: '/matches', icon: Calendar },
    { name: 'Compare', path: '/compare', icon: Swords },
    { name: 'Fan Zone', path: '/fan-zone', icon: Flame },
    { name: 'IPL 2027 Tracker', path: '/ipl-2027', icon: RefreshCw },
    { name: 'My Profile', path: '/profile', icon: CircleUser },
  ]

  // ADMIN MENU
  const adminMenu = [
    { name: 'Admin Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Manage Players', path: '/manage-players', icon: UserPen },
    { name: 'Manage Users', path: '/admin#admin-users', icon: Users },
    { name: 'Players', path: '/players', icon: User },
    { name: 'Teams', path: '/teams', icon: Trophy },
    { name: 'Matches', path: '/matches', icon: Calendar },
    { name: 'IPL 2027 Tracker', path: '/ipl-2027', icon: RefreshCw },
  ]
  const menuItems = isAdmin ? adminMenu : userMenu

  // OPEN LOGOUT POPUP
  const handleLogout = () => {
    setShowLogout(true)
  }

  // CANCEL LOGOUT
  const cancelLogout = () => {
    setShowLogout(false)
  }

  // CONFIRM LOGOUT
  const confirmLogout = () => {
    sessionStorage.removeItem('heli7-current-user')

    setShowLogout(false)
    closeSidebar()

    navigate('/login', { replace: true })
  }

  return (
    <>
      {/* MOBILE SIDEBAR OVERLAY */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={closeSidebar}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>

        <div className="sidebar-logo">
          IPLX<span>11</span>
        </div>

        <p className="menu-title">
          {isAdmin ? 'ADMIN MENU' : 'USER MENU'}
        </p>

        <nav>
          {menuItems.map((item) => (
            <NavLink
              to={item.path}
              key={item.name}
              onClick={closeSidebar}
              className="sidebar-link"
            >
             <span><item.icon size={18} /></span>
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* LOGOUT BUTTON */}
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

      {/* LOGOUT CONFIRMATION MODAL */}
      {showLogout && (
        <div
          className="logout-modal-overlay"
          onClick={cancelLogout}
        >
          <div
            className="logout-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="logout-icon">
              🚪
            </div>

            <h2>Logout Confirmation</h2>

            <p>
              Are you sure you want to logout
              from IPLX11?
            </p>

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