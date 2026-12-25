import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faHouse,
  faUser,
  faTrophy,
  faCalendarDays,
  faScaleBalanced,
  faFire,
  faRotate,
  faCircleUser,
  faGauge,
  faUserPen,
  faUsers,
  faRightFromBracket
} from '@fortawesome/free-solid-svg-icons'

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
    { name: 'Home', path: '/', icon: faHouse },
    { name: 'Players', path: '/players', icon: faUser },
    { name: 'Teams', path: '/teams', icon: faTrophy },
    { name: 'Matches', path: '/matches', icon: faCalendarDays },
    { name: 'Compare', path: '/compare', icon: faScaleBalanced },
    { name: 'Fan Zone', path: '/fan-zone', icon: faFire },
    { name: 'IPL 2027 Tracker', path: '/ipl-2027', icon: faRotate },
    { name: 'My Profile', path: '/profile', icon: faCircleUser },
  ]

  // ADMIN MENU
  const adminMenu = [
    { name: 'Admin Dashboard', path: '/admin', icon: faGauge },
    { name: 'Manage Players', path: '/manage-players', icon: faUserPen },
    { name: 'Manage Users', path: '/admin#admin-users', icon: faUsers },
    { name: 'Players', path: '/players', icon: faUser },
    { name: 'Teams', path: '/teams', icon: faTrophy },
    { name: 'Matches', path: '/matches', icon: faCalendarDays },
    { name: 'IPL 2027 Tracker', path: '/ipl-2027', icon: faRotate },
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

        {/* IPLX11 LOGO */}
        <div className="sidebar-logo">
          <img
            src="/images/iplx11-logo.png"
            alt="IPLX11 - IPL Cricket Platform"
            className="sidebar-brand-logo"
          />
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
              <span>
                <FontAwesomeIcon icon={item.icon} />
              </span>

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
            <span>
              <FontAwesomeIcon icon={faRightFromBracket} />
            </span>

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
              <FontAwesomeIcon icon={faRightFromBracket} />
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