import { NavLink } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faHouse,
  faUsers,
  faShieldHalved,
  faCalendarDays,
  faScaleBalanced,
  faFlag
} from '@fortawesome/free-solid-svg-icons'

function Navbar() {
  return (
    <nav className="navbar">

      <div className="logo">
        IPLX<span>11</span>
      </div>

      <div className="nav-links">

        <NavLink to="/">
          <FontAwesomeIcon icon={faHouse} />
          Home
        </NavLink>

        <NavLink to="/players">
          <FontAwesomeIcon icon={faUsers} />
          Players
        </NavLink>

        <NavLink to="/teams">
          <FontAwesomeIcon icon={faShieldHalved} />
          Teams
        </NavLink>

        <NavLink to="/matches">
          <FontAwesomeIcon icon={faCalendarDays} />
          Matches
        </NavLink>

        <NavLink to="/compare">
          <FontAwesomeIcon icon={faScaleBalanced} />
          Compare
        </NavLink>

        <NavLink to="/fan-zone">
          <FontAwesomeIcon icon={faFlag} />
          Fan Zone
        </NavLink>

      </div>

      <button className="login-btn">Login</button>

    </nav>
  )
}

export default Navbar