import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function getUserToken() {
  const possibleKeys = [
    'iplx11-user-token',
    'heli7-user-token',
    'user-token',
    'access_token'
  ]

  for (const key of possibleKeys) {
    const token = sessionStorage.getItem(key) || localStorage.getItem(key)

    if (token) return token
  }

  try {
    const currentUser = JSON.parse(
      sessionStorage.getItem('heli7-current-user') || '{}'
    )

    return currentUser.access_token || currentUser.token || null
  } catch {
    return null
  }
}

function UserProfile() {
  const [currentUser, setCurrentUser] = useState(null)

  const [name, setName] = useState('')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [favouriteTeam, setFavouriteTeam] = useState('')
  const [favouritePlayers, setFavouritePlayers] = useState([])

  const [editMode, setEditMode] = useState(false)
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const teams = [
    'Chennai Super Kings',
    'Mumbai Indians',
    'Royal Challengers Bengaluru',
    'Kolkata Knight Riders',
    'Sunrisers Hyderabad',
    'Rajasthan Royals',
    'Delhi Capitals',
    'Punjab Kings',
    'Gujarat Titans',
    'Lucknow Super Giants'
  ]

  const playerOptions = [
    'MS Dhoni',
    'Virat Kohli',
    'Rohit Sharma',
    'Jasprit Bumrah',
    'Ravindra Jadeja',
    'Ruturaj Gaikwad',
    'Suryakumar Yadav',
    'Hardik Pandya',
    'Sanju Samson',
    'Rishabh Pant'
  ]

  // LOAD USER DETAILS
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const storedUser = sessionStorage.getItem(
          'heli7-current-user'
        )

        if (!storedUser) {
          setLoading(false)
          return
        }

        const loggedInUser = JSON.parse(storedUser)

        if (!loggedInUser?.id) {
          setMessage('User information not found. Please login again.')
          setLoading(false)
          return
        }

        const token = getUserToken()

        if (!token) {
          setMessage('Login session expired. Please login again.')
          setLoading(false)
          return
        }

        setCurrentUser(loggedInUser)
        setName(loggedInUser.name || '')
        setUsername(loggedInUser.username || '')
        setEmail(loggedInUser.email || '')

        const response = await fetch(
          `${API_URL}/users/${loggedInUser.id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(
            data.detail || 'Unable to load latest profile details'
          )
        }

        const user = data.user

        if (user) {
          const players = Array.isArray(user.favourite_players)
            ? user.favourite_players
            : []

          setCurrentUser(user)
          setName(user.name || '')
          setUsername(user.username || '')
          setEmail(user.email || '')
          setFavouriteTeam(user.favourite_team || '')
          setFavouritePlayers(players)

          sessionStorage.setItem(
            'heli7-current-user',
            JSON.stringify({
              ...loggedInUser,
              id: user.id,
              name: user.name || '',
              username: user.username || '',
              email: user.email || '',
              role: user.role || 'user'
            })
          )
        }

      } catch (error) {
        console.error('Profile Loading Error:', error)

        setMessage(
          'Unable to refresh profile from database. Showing saved details.'
        )
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  // SELECT FAVOURITE PLAYERS
  const handlePlayerChange = (player) => {
    setFavouritePlayers(previous => {
      if (previous.includes(player)) {
        return previous.filter(item => item !== player)
      }

      return [...previous, player]
    })
  }

  // SAVE PROFILE TO DATABASE
  const handleSave = async (e) => {
    e.preventDefault()

    if (!name.trim() || !username.trim()) {
      setMessage('Please fill in your name and username.')
      return
    }

    if (!currentUser?.id) {
      setMessage('User not found. Please login again.')
      return
    }

    const token = getUserToken()

    if (!token) {
      setMessage('Login session expired. Please login again.')
      return
    }

    setSaving(true)
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/users/${currentUser.id}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            name: name.trim(),
            username: username.trim(),
            favourite_team: favouriteTeam,
            favourite_players: favouritePlayers
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Profile update failed')
      }

      const updatedUser = {
        ...currentUser,
        name: name.trim(),
        username: username.trim(),
        favourite_team: favouriteTeam,
        favourite_players: favouritePlayers
      }

      setCurrentUser(updatedUser)

      sessionStorage.setItem(
        'heli7-current-user',
        JSON.stringify({
          ...JSON.parse(
            sessionStorage.getItem('heli7-current-user') || '{}'
          ),
          id: updatedUser.id,
          name: updatedUser.name,
          username: updatedUser.username,
          email: updatedUser.email,
          role: updatedUser.role || 'user'
        })
      )

      setEditMode(false)
      setMessage('Profile updated successfully!')

    } catch (error) {
      console.error('Profile Update Error:', error)
      setMessage(error.message || 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  // LOADING
  if (loading) {
    return (
      <div className="profile-not-logged">
        <h2>Loading Profile...</h2>
      </div>
    )
  }

  // USER NOT LOGGED IN
  if (!currentUser) {
    return (
      <div className="profile-not-logged">
        <span>👤</span>
        <h2>Please Login</h2>
        <p>You need to login to view your profile.</p>
        <Link to="/login">Go to Login →</Link>
      </div>
    )
  }

  const displayName = name || username || 'User'

  return (
    <div className="user-profile-page">

      <div className="user-profile-header">
        <div>
          <p className="user-profile-label">
            IPLX11 ACCOUNT
          </p>

          <h1>My Profile</h1>

          <p>
            Manage your personal details and cricket preferences.
          </p>
        </div>

        <span className="user-profile-header-icon">
          👤
        </span>
      </div>

      <div className="user-profile-card">

        <div className="user-profile-top">

          <div className="user-profile-avatar">
            {displayName.charAt(0).toUpperCase()}
          </div>

          <div className="user-profile-info">
            <h2>{displayName}</h2>
            <p>{email}</p>

            <span className="user-profile-badge">
              IPLX11 MEMBER
            </span>
          </div>

          <button
            className="user-profile-edit-btn"
            onClick={() => {
              if (editMode) {
                setName(currentUser.name || '')
                setUsername(currentUser.username || '')
                setFavouriteTeam(currentUser.favourite_team || '')
                setFavouritePlayers(
                  currentUser.favourite_players || []
                )
              }

              setEditMode(!editMode)
              setMessage('')
            }}
            type="button"
          >
            {editMode ? 'Cancel' : '✏️ Edit Profile'}
          </button>

        </div>

        {message && (
          <div className="user-profile-message">
            {message}
          </div>
        )}

        <section className="user-profile-section">

          <div className="user-profile-section-heading">
            <div>
              <p>ACCOUNT INFORMATION</p>
              <h3>Personal Details</h3>
            </div>
          </div>

          <form onSubmit={handleSave}>

            <div className="user-profile-fields">

              <div className="user-profile-field">
                <label>Full Name</label>

                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={!editMode}
                  placeholder="Enter your full name"
                />
              </div>

              <div className="user-profile-field">
                <label>Username</label>

                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  disabled={!editMode}
                  placeholder="Enter username"
                />
              </div>

              <div className="user-profile-field">
                <label>Email Address</label>

                <input
                  type="email"
                  value={email}
                  disabled
                  placeholder="Email address"
                />
              </div>

              <div className="user-profile-field">
                <label>Account Type</label>

                <input
                  type="text"
                  value="IPLX11 User"
                  disabled
                />
              </div>

            </div>

            {editMode && (
              <button
                type="submit"
                className="user-profile-save-btn"
                disabled={saving}
              >
                {saving ? 'SAVING...' : '💾 Save Changes'}
              </button>
            )}

          </form>

        </section>

        <section className="user-profile-section">

          <div className="user-profile-section-heading">
            <div>
              <p>YOUR CRICKET INTEREST</p>
              <h3>Favourite IPL Team</h3>
            </div>
          </div>

          <select
            value={favouriteTeam}
            onChange={(e) => setFavouriteTeam(e.target.value)}
            disabled={!editMode}
            className="user-profile-team-select"
          >
            <option value="">Select Favourite Team</option>

            {teams.map(team => (
              <option key={team} value={team}>
                {team}
              </option>
            ))}
          </select>

        </section>

        <section className="user-profile-section">

          <div className="user-profile-section-heading">
            <div>
              <p>YOUR FAVOURITES</p>
              <h3>Favourite Players</h3>
            </div>
          </div>

          {editMode ? (
            <div className="user-profile-player-options">

              {playerOptions.map(player => (
                <button
                  key={player}
                  type="button"
                  className={
                    favouritePlayers.includes(player)
                      ? 'selected'
                      : ''
                  }
                  onClick={() => handlePlayerChange(player)}
                >
                  {favouritePlayers.includes(player) ? '✓ ' : '+ '}
                  {player}
                </button>
              ))}

            </div>
          ) : (
            <div className="user-profile-favourite-list">

              {favouritePlayers.length > 0 ? (
                favouritePlayers.map(player => (
                  <span key={player}>
                    🏏 {player}
                  </span>
                ))
              ) : (
                <p>No favourite players selected yet.</p>
              )}

            </div>
          )}

        </section>

      </div>

      <div className="user-profile-footer">
        <p>IPLX11 MEMBER PROFILE</p>
        <span>Your cricket. Your favourites. Your IPLX11.</span>
      </div>

    </div>
  )
}

export default UserProfile