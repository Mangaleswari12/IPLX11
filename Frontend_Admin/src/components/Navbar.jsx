import { NavLink } from 'react-router-dom'

function Navbar() {
  return (
    <nav className="navbar">

      <div className="logo">
        IPLX<span>11</span>
      </div>

      <div className="nav-links">
        <NavLink to="/">Home</NavLink>
        <NavLink to="/players">Players</NavLink>
        <NavLink to="/teams">Teams</NavLink>
        <NavLink to="/matches">Matches</NavLink>
        <NavLink to="/compare">Compare</NavLink>
        <NavLink to="/fan-zone">Fan Zone</NavLink>
      </div>

      <button className="login-btn">Login</button>

    </nav>
  )
}

export default Navbar