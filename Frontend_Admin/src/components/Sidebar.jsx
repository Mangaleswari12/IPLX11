// import { useState } from 'react'
// import { NavLink } from 'react-router-dom'
// import { logoutAdmin } from '../data/auth'
// import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import {
//   faGaugeHigh,
//   faUserPen,
//   faUsers,
//   faTrophy,
//   faCalendarDays,
//   faScaleBalanced,
//   faGavel,
//   faGear,
//   faRightFromBracket
// } from '@fortawesome/free-solid-svg-icons'

// function Sidebar({ sidebarOpen, closeSidebar }) {
//   const [showLogout, setShowLogout] = useState(false)

//   const adminMenu = [
//     { name: 'Dashboard', path: '/admin', icon: faGaugeHigh },
//     { name: 'Manage Players', path: '/manage-players', icon: faUserPen },
//     { name: 'Manage Teams', path: '/teams', icon: faTrophy },
//     { name: 'Match Center', path: '/matches', icon: faCalendarDays },
//     { name: 'Player Comparison', path: '/compare', icon: faScaleBalanced },
//     { name: 'Auction Management', path: '/auction', icon: faGavel },
//     { name: 'Manage Users', path: '/admin#admin-users', icon: faUsers },
//     { name: 'Settings', path: '/settings', icon: faGear },
//   ]

//   const handleLogout = () => {
//     setShowLogout(true)
//   }

//   const cancelLogout = () => {
//     setShowLogout(false)
//   }

//   const confirmLogout = () => {
//     setShowLogout(false)
//     closeSidebar()
//     logoutAdmin()
//     window.location.href = 'http://localhost:5173/login'
//   }

//   return (
//     <>
//       {sidebarOpen && (
//         <div
//           className="sidebar-overlay"
//           onClick={closeSidebar}
//         />
//       )}

//       <aside className={`sidebar ${sidebarOpen ? 'open' : ''}`}>

//         {/* IPLX11 BRAND LOGO */}
//         <div className="sidebar-logo">
//           <img
//             src="/images/iplx11-logo.png"
//             alt="IPLX11 - IPL Cricket Platform"
//             className="sidebar-brand-logo"
//           />
//         </div>

//         <p className="menu-title">ADMIN MENU</p>

//         <nav>
//           {adminMenu.map((item) => (
//             <NavLink
//               to={item.path}
//               key={item.name}
//               onClick={closeSidebar}
//               className="sidebar-link"
//             >
//               <span>
//                 <FontAwesomeIcon icon={item.icon} />
//               </span>

//               {item.name}
//             </NavLink>
//           ))}
//         </nav>

//         <div className="sidebar-logout">
//           <button
//             onClick={handleLogout}
//             className="sidebar-link"
//             type="button"
//           >
//             <span>
//               <FontAwesomeIcon icon={faRightFromBracket} />
//             </span>

//             Logout
//           </button>
//         </div>

//       </aside>

//       {showLogout && (
//         <div
//           className="logout-modal-overlay"
//           onClick={cancelLogout}
//         >
//           <div
//             className="logout-modal"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <div className="logout-icon">
//               <FontAwesomeIcon icon={faRightFromBracket} />
//             </div>

//             <h2>Logout Confirmation</h2>

//             <p>Are you sure you want to logout from IPLX11?</p>

//             <div className="logout-modal-buttons">
//               <button
//                 className="logout-cancel"
//                 onClick={cancelLogout}
//                 type="button"
//               >
//                 No, Stay
//               </button>

//               <button
//                 className="logout-confirm"
//                 onClick={confirmLogout}
//                 type="button"
//               >
//                 Yes, Logout
//               </button>
//             </div>
//           </div>
//         </div>
//       )}
//     </>
//   )
// }

// export default Sidebar



import { useState } from 'react'
import { NavLink } from 'react-router-dom'
import { logoutAdmin } from '../data/auth'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faGaugeHigh,
  faUserPen,
  faUsers,
  faTrophy,
  faCalendarDays,
  faScaleBalanced,
  faGavel,
  faGear,
  faRightFromBracket
} from '@fortawesome/free-solid-svg-icons'

function Sidebar({ sidebarOpen, closeSidebar }) {
  const [showLogout, setShowLogout] = useState(false)

  const adminMenu = [
    { name: 'Dashboard', path: '/admin', icon: faGaugeHigh },
    { name: 'Manage Players', path: '/admin/manage-players', icon: faUserPen },
    { name: 'Manage Teams', path: '/admin/teams', icon: faTrophy },
    { name: 'Match Center', path: '/admin/matches', icon: faCalendarDays },
    { name: 'Player Comparison', path: '/admin/compare', icon: faScaleBalanced },
    { name: 'Auction Management', path: '/admin/auction', icon: faGavel },
    { name: 'Manage Users', path: '/admin#admin-users', icon: faUsers },
    { name: 'Settings', path: '/admin/settings', icon: faGear },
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
    window.location.href = '/login'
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
          <img
            src="/admin/images/iplx11-logo.png"
            alt="IPLX11 - IPL Cricket Platform"
            className="sidebar-brand-logo"
          />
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
              <span>
                <FontAwesomeIcon icon={item.icon} />
              </span>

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
            <span>
              <FontAwesomeIcon icon={faRightFromBracket} />
            </span>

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
            <div className="logout-icon">
              <FontAwesomeIcon icon={faRightFromBracket} />
            </div>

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