
import { useState, useEffect } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBaseballBatBall,
  faTrophy,
  faCalendarDays,
  faUsers,
  faShieldHalved,
  faScaleBalanced,
  faCircleDot,
  faCircleCheck,
  faMagnifyingGlass,
  faXmark,
  faEye,
  faBan,
  faTrash,
  faUserGroup
} from '@fortawesome/free-solid-svg-icons'
import { usePlayers } from '../context/PlayerContext'

const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const TEAMS_API = `${API_BASE}/teams/`
const MATCHES_API = `${API_BASE}/matches/`
const USERS_API = `${API_BASE}/users/`

function Admin() {
  const location = useLocation()

  useEffect(() => {
    if (location.hash === '#admin-users') {
      setTimeout(() => {
        document.getElementById('admin-users')?.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        })
      }, 200)
    }
  }, [location.pathname, location.hash])

  const { players } = usePlayers()

  const [teams, setTeams] = useState([])
  const [matches, setMatches] = useState([])

  const [dashboardLoading, setDashboardLoading] = useState(true)
  const [dashboardError, setDashboardError] = useState('')

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setDashboardLoading(true)
        setDashboardError('')

        const [teamsResponse, matchesResponse] = await Promise.all([
          fetch(TEAMS_API),
          fetch(MATCHES_API),
        ])

        if (!teamsResponse.ok || !matchesResponse.ok) {
          throw new Error('Unable to load dashboard data.')
        }

        const teamsData = await teamsResponse.json()
        const matchesData = await matchesResponse.json()

        setTeams(teamsData.teams || [])
        setMatches(matchesData.matches || [])

      } catch (error) {
        setDashboardError(error.message)
      } finally {
        setDashboardLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const [userSearch, setUserSearch] = useState('')
  const [userFilter, setUserFilter] = useState('All')
  const [selectedUser, setSelectedUser] = useState(null)

  // GET REGISTERED USERS FROM DATABASE
  const [users, setUsers] = useState([])
  const [usersLoading, setUsersLoading] = useState(true)

  const fetchUsers = async () => {
    try {
      const token = sessionStorage.getItem('iplx11-admin-token')

      if (!token) {
        throw new Error('Admin token not found')
      }

      const response = await fetch(USERS_API, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to fetch users')
      }

      setUsers(data.users || [])

    } catch (error) {
      console.error('Users API Error:', error)
      alert(error.message)
    } finally {
      setUsersLoading(false)
    }
  }

  useEffect(() => {
    fetchUsers()
  }, [])

  // CURRENT LOGGED-IN ADMIN
  let currentUser = {}

  try {
    currentUser = JSON.parse(
      sessionStorage.getItem('iplx11-current-admin') || '{}'
    )
  } catch {
    currentUser = {}
  }

  // GET STATUS
  const getUserStatus = (user) => {
    return user.status || 'Active'
  }

  // CHECK CURRENT ADMIN
  const isCurrentUser = (user) => {
    return (
      String(user.id) === String(currentUser.id) ||
      (
        user.email &&
        user.email.toLowerCase() ===
        (currentUser.email || '').toLowerCase()
      )
    )
  }

  // USER COUNTS
  const activeUsers = users.filter(
    user => getUserStatus(user) === 'Active'
  )

  const inactiveUsers = users.filter(
    user => getUserStatus(user) === 'Inactive'
  )

  // SEARCH AND FILTER
  const filteredUsers = users.filter(user => {
    const search = userSearch.toLowerCase()

    const matchesSearch =
      (user.name || '').toLowerCase().includes(search) ||
      (user.username || '').toLowerCase().includes(search) ||
      (user.email || '').toLowerCase().includes(search)

    const status = getUserStatus(user)

    const matchesStatus =
      userFilter === 'All' ||
      (userFilter === 'Active' && status === 'Active') ||
      (userFilter === 'Inactive' && status === 'Inactive')

    return matchesSearch && matchesStatus
  })

  // CHANGE ACCOUNT STATUS
  const handleStatusChange = async (userId) => {
    const user = users.find(
      item => String(item.id) === String(userId)
    )

    if (!user) return

    if (isCurrentUser(user)) {
      alert('You cannot deactivate your own account.')
      return
    }

    const currentStatus = getUserStatus(user)

    const newStatus =
      currentStatus === 'Active' ? 'Inactive' : 'Active'

    const confirmChange = window.confirm(
      `${newStatus === 'Inactive' ? 'Deactivate' : 'Activate'} ${user.username}'s account?`
    )

    if (!confirmChange) return

    try {
      const token = sessionStorage.getItem('iplx11-admin-token')

      const response = await fetch(
        `${USERS_API}admin/${userId}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status: newStatus })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Status update failed')
      }

      alert(data.message)
      await fetchUsers()

      if (
        selectedUser &&
        String(selectedUser.id) === String(userId)
      ) {
        setSelectedUser({
          ...user,
          status: newStatus
        })
      }

    } catch (error) {
      alert(error.message)
      await fetchUsers()
    }
  }

  // DELETE USER
  const handleDeleteUser = async (userId) => {
    const user = users.find(
      item => String(item.id) === String(userId)
    )

    if (!user) return

    if (isCurrentUser(user)) {
      alert('You cannot delete your own admin account.')
      return
    }

    const confirmDelete = window.confirm(
      `Are you sure you want to permanently delete ${user.username}'s account?`
    )

    if (!confirmDelete) return

    try {
      const token = sessionStorage.getItem('iplx11-admin-token')

      const response = await fetch(
        `${USERS_API}admin/${userId}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'User deletion failed')
      }

      alert(data.message)

      if (
        selectedUser &&
        String(selectedUser.id) === String(userId)
      ) {
        setSelectedUser(null)
      }

      await fetchUsers()

    } catch (error) {
      alert(error.message)
      await fetchUsers()
    }
  }

  // MATCH STATISTICS
  const liveMatches = matches.filter(
    match => match.status === 'LIVE'
  ).length

  const upcomingMatches = matches.filter(
    match => match.status === 'UPCOMING'
  ).length

  const completedMatches = matches.filter(
    match => match.status === 'COMPLETED'
  ).length

  // DASHBOARD CARDS
  const stats = [
    {
      title: 'Total Players',
      count: players.length,
      icon: faBaseballBatBall,
      color: 'purple',
      link: '/manage-players',
      action: 'Manage Players'
    },
    {
      title: 'Total Teams',
      count: teams.length,
      icon: faTrophy,
      color: 'purple',
      link: '/teams',
      action: 'View Teams'
    },
    {
      title: 'Total Matches',
      count: matches.length,
      icon: faCalendarDays,
      color: 'purple',
      link: '/matches',
      action: 'View Matches'
    },
    {
      title: 'Registered Users',
      count: users.length,
      icon: faUsers,
      color: 'purple',
      link: '#admin-users',
      action: 'View Users'
    }
  ]

  // QUICK ACTIONS
  const quickActions = [
    {
      title: 'Manage Players',
      description: 'Add, edit and remove IPL players.',
      icon: faBaseballBatBall,
      link: '/manage-players'
    },
    {
      title: 'Manage Teams',
      description: 'View all IPL franchises.',
      icon: faTrophy,
      link: '/teams'
    },
    {
      title: 'Match Center',
      description: 'Check live, upcoming and completed matches.',
      icon: faCalendarDays,
      link: '/matches'
    },
    {
      title: 'Player Comparison',
      description: 'Compare player performance.',
      icon: faScaleBalanced,
      link: '/compare'
    }
  ]

  return (
    <div className="admin-dashboard">

      {/* DASHBOARD HEADER */}
      <div className="admin-dashboard-header">
        <div>
          <p className="admin-dashboard-label">
            IPLX11 MANAGEMENT SYSTEM
          </p>

          <h1>Admin Dashboard</h1>

          <p className="admin-dashboard-subtitle">
            Welcome to your IPLX11 control centre.
            Manage your cricket platform from one place.
          </p>
        </div>

        <div className="admin-dashboard-badge">
          <FontAwesomeIcon icon={faShieldHalved} />
          {' '}
          ADMIN PANEL
        </div>
      </div>

      {/* STATISTICS */}
      <section className="admin-overview">
        <div className="admin-section-heading">
          <div>
            <p>OVERVIEW</p>
            <h2>Website Statistics</h2>
          </div>

          <span>IPLX11 LIVE DATA</span>
        </div>

        <div className="admin-stats-grid">
          {stats.map(stat => {
            const cardContent = (
              <>
                <div className="admin-stat-top">
                  <span className="admin-stat-icon">
                    <FontAwesomeIcon icon={stat.icon} />
                  </span>

                  <span className="admin-stat-indicator">
                    ●
                  </span>
                </div>

                <h2>{stat.count}</h2>
                <p>{stat.title}</p>

                <span className="admin-stat-action">
                  {stat.action} →
                </span>
              </>
            )

            return stat.link === '#admin-users' ? (
              <a
                className={`admin-stat-card ${stat.color}`}
                key={stat.title}
                href="#admin-users"
              >
                {cardContent}
              </a>
            ) : (
              <Link
                className={`admin-stat-card ${stat.color}`}
                key={stat.title}
                to={stat.link}
              >
                {cardContent}
              </Link>
            )
          })}
        </div>
      </section>

      {/* MATCH OVERVIEW */}
      <section className="admin-match-overview">
        <div className="admin-section-heading">
          <div>
            <p>MATCH CENTER</p>
            <h2>Match Overview</h2>
          </div>

          <Link to="/matches">View All →</Link>
        </div>

        <div className="admin-match-stats">
          <div className="admin-match-stat">
            <span>
              <FontAwesomeIcon icon={faCircleDot} />
            </span>
            <div>
              <h3>{liveMatches}</h3>
              <p>Live Matches</p>
            </div>
          </div>

          <div className="admin-match-stat">
            <span>
              <FontAwesomeIcon icon={faCalendarDays} />
            </span>
            <div>
              <h3>{upcomingMatches}</h3>
              <p>Upcoming Matches</p>
            </div>
          </div>

          <div className="admin-match-stat">
            <span>
              <FontAwesomeIcon icon={faCircleCheck} />
            </span>
            <div>
              <h3>{completedMatches}</h3>
              <p>Completed Matches</p>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section className="admin-quick-actions">
        <div className="admin-section-heading">
          <div>
            <p>CONTROL PANEL</p>
            <h2>Quick Actions</h2>
          </div>
        </div>

        <div className="admin-actions-grid">
          {quickActions.map(action => (
            <Link
              to={action.link}
              className="admin-action-card"
              key={action.title}
            >
              <span className="admin-action-icon">
                <FontAwesomeIcon icon={action.icon} />
              </span>

              <h3>{action.title}</h3>
              <p>{action.description}</p>

              <span className="admin-action-arrow">
                OPEN PANEL →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* REGISTERED USERS */}
      <section
        className="admin-users-section"
        id="admin-users"
      >
        <div className="admin-section-heading">
          <div>
            <p>ACCOUNT MANAGEMENT</p>
            <h2>Registered Users</h2>
          </div>

          <span>{users.length} TOTAL ACCOUNTS</span>
        </div>

        {/* USER SUMMARY */}
        <div className="admin-user-summary">

          <div className="admin-user-summary-card">
            <span>
              <FontAwesomeIcon icon={faUsers} />
            </span>
            <div>
              <h3>{users.length}</h3>
              <p>Total Accounts</p>
            </div>
          </div>

          <div className="admin-user-summary-card">
            <span>
              <FontAwesomeIcon icon={faCircleCheck} />
            </span>
            <div>
              <h3>{activeUsers.length}</h3>
              <p>Active Accounts</p>
            </div>
          </div>

          <div className="admin-user-summary-card">
            <span>
              <FontAwesomeIcon icon={faBan} />
            </span>
            <div>
              <h3>{inactiveUsers.length}</h3>
              <p>Inactive Accounts</p>
            </div>
          </div>

        </div>

        {/* SEARCH AND FILTER */}
        <div className="admin-user-controls">

          <input
            type="text"
            placeholder="Search by name, username or email..."
            value={userSearch}
            onChange={e => setUserSearch(e.target.value)}
          />

          <select
            value={userFilter}
            onChange={e => setUserFilter(e.target.value)}
          >
            <option value="All">All Accounts</option>
            <option value="Active">Active Accounts</option>
            <option value="Inactive">Inactive Accounts</option>
          </select>

        </div>

        {/* USERS TABLE */}
        <div className="admin-users-table-wrapper">
          <table className="admin-users-table">

            <thead>
              <tr>
                <th>#</th>
                <th>User</th>
                <th>Username</th>
                <th>Email</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {usersLoading ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '30px' }}>
                    Loading users...
                  </td>
                </tr>
              ) : filteredUsers.length > 0 ? (
                filteredUsers.map((user, index) => {
                  const status = getUserStatus(user)
                  const isSelf = isCurrentUser(user)

                  return (
                    <tr key={user.id || user.email || index}>

                      <td>{index + 1}</td>

                      <td>
                        <div className="admin-user-name">
                          <span>
                            {(user.name || user.username || 'U')
                              .charAt(0)
                              .toUpperCase()}
                          </span>

                          <strong>
                            {user.name || 'Not Available'}
                          </strong>
                        </div>
                      </td>

                      <td>{user.username || '—'}</td>

                      <td>{user.email || '—'}</td>

                      <td>
                        <span
                          className={`admin-account-status ${
                            status.toLowerCase()
                          }`}
                        >
                          {status.toUpperCase()}
                        </span>
                      </td>

                      <td>
                        <div className="admin-user-actions">

                          <button
                            className="admin-view-btn"
                            onClick={() => setSelectedUser(user)}
                          >
                            <FontAwesomeIcon icon={faEye} />
                            {' '}
                            View
                          </button>

                          <button
                            className="admin-status-btn"
                            disabled={isSelf}
                            onClick={() => handleStatusChange(user.id)}
                          >
                            {status === 'Active' ? (
                              <>
                                <FontAwesomeIcon icon={faBan} />
                                {' '}
                                Deactivate
                              </>
                            ) : (
                              <>
                                <FontAwesomeIcon icon={faCircleCheck} />
                                {' '}
                                Activate
                              </>
                            )}
                          </button>

                          <button
                            className="admin-delete-btn"
                            disabled={isSelf}
                            onClick={() => handleDeleteUser(user.id)}
                          >
                            <FontAwesomeIcon icon={faTrash} />
                            {' '}
                            Delete
                          </button>

                        </div>
                      </td>

                    </tr>
                  )
                })
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="admin-users-empty">
                      <span>
                        <FontAwesomeIcon icon={faUserGroup} />
                      </span>
                      <h3>No Users Found</h3>
                      <p>No accounts match your search.</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>

          </table>
        </div>

      </section>

      {/* USER DETAILS MODAL */}
      {selectedUser && (
        <div
          className="admin-user-modal-overlay"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="admin-user-modal"
            onClick={e => e.stopPropagation()}
          >

            <button
              className="admin-modal-close"
              onClick={() => setSelectedUser(null)}
            >
              <FontAwesomeIcon icon={faXmark} />
            </button>

            <div className="admin-modal-avatar">
              {(selectedUser.name || selectedUser.username || 'U')
                .charAt(0)
                .toUpperCase()}
            </div>

            <h2>User Details</h2>

            <p className="admin-modal-subtitle">
              IPLX11 Account Information
            </p>

            <div className="admin-user-detail-list">

              <div>
                <span>Full Name</span>
                <strong>{selectedUser.name || 'Not Available'}</strong>
              </div>

              <div>
                <span>Username</span>
                <strong>{selectedUser.username || '—'}</strong>
              </div>

              <div>
                <span>Email Address</span>
                <strong>{selectedUser.email || '—'}</strong>
              </div>

              <div>
                <span>Account Status</span>
                <strong>
                  {getUserStatus(selectedUser).toUpperCase()}
                </strong>
              </div>

              <div>
                <span>Account ID</span>
                <strong>{selectedUser.id || '—'}</strong>
              </div>

            </div>

            <button
              className="admin-modal-done"
              onClick={() => setSelectedUser(null)}
            >
              CLOSE
            </button>

          </div>
        </div>
      )}

      {/* RECENT MATCHES */}
      <section className="admin-recent-matches">
        <div className="admin-section-heading">
          <div>
            <p>IPL FIXTURES</p>
            <h2>Recent Match Updates</h2>
          </div>

          <Link to="/matches">All Matches →</Link>
        </div>

        <div className="admin-recent-list">
          {matches.slice(0, 5).map(match => (
            <div
              className="admin-recent-match"
              key={match.id}
            >
              <div className="admin-recent-teams">
                <strong>{match.team1}</strong>
                <span>VS</span>
                <strong>{match.team2}</strong>
              </div>

              <div className="admin-recent-status">
                <span className={`match-status ${match.status.toLowerCase()}`}>
                  {match.status}
                </span>
              </div>

              <p>{match.venue}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <div className="admin-dashboard-footer">
        <p>IPLX11 ADMIN CONTROL PANEL</p>
        <span>Manage. Monitor. Control.</span>
      </div>

    </div>
  )
}

export default Admin
