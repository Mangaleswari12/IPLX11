import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faUser,
  faCamera,
  faPen,
  faFloppyDisk,
  faBaseballBatBall
} from '@fortawesome/free-solid-svg-icons'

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
  const [imageLoading, setImageLoading] = useState(false)

  // CHANGE PASSWORD STATES
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [changingPassword, setChangingPassword] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordMessageType, setPasswordMessageType] = useState('')
  const [showPasswords, setShowPasswords] = useState(false)

  const fileInputRef = useRef(null)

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

  // SAVE USER SESSION
  const updateStoredUser = (updatedUser) => {
    const storedUser = JSON.parse(
      sessionStorage.getItem('heli7-current-user') || '{}'
    )

    sessionStorage.setItem(
      'heli7-current-user',
      JSON.stringify({
        ...storedUser,
        id: updatedUser.id,
        name: updatedUser.name,
        username: updatedUser.username,
        email: updatedUser.email,
        role: updatedUser.role || 'user',
        profile_image: updatedUser.profile_image || null
      })
    )
  }

  // LOAD USER DETAILS
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const storedUser = sessionStorage.getItem('heli7-current-user')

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

          updateStoredUser(user)
        }

      } catch (error) {
        console.error('Profile Loading Error:', error)
        setMessage('Unable to refresh profile from database.')
      } finally {
        setLoading(false)
      }
    }

    fetchProfile()
  }, [])

  // SELECT IMAGE
  const handleImageSelect = async (e) => {
    const file = e.target.files?.[0]

    if (!file) return

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ]

    if (!allowedTypes.includes(file.type)) {
      setMessage('Please select JPG, PNG or WEBP image.')
      e.target.value = ''
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage('Image size must be below 2 MB.')
      e.target.value = ''
      return
    }

    const token = getUserToken()

    if (!token || !currentUser?.id) {
      setMessage('Please login again.')
      return
    }

    setImageLoading(true)
    setMessage('')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await fetch(
        `${API_URL}/users/${currentUser.id}/profile-image`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`
          },
          body: formData
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Image upload failed.')
      }

      const updatedUser = {
        ...currentUser,
        profile_image: data.profile_image
      }

      setCurrentUser(updatedUser)
      updateStoredUser(updatedUser)

      setMessage('Profile picture updated successfully!')

    } catch (error) {
      console.error('Image Upload Error:', error)
      setMessage(error.message || 'Unable to upload image.')
    } finally {
      setImageLoading(false)
      e.target.value = ''
    }
  }

  // REMOVE PROFILE IMAGE
  const handleRemoveImage = async () => {
    if (!currentUser?.id) return

    const token = getUserToken()

    if (!token) {
      setMessage('Please login again.')
      return
    }

    if (!window.confirm('Are you sure you want to remove your profile photo?')) {
      return
    }

    setImageLoading(true)
    setMessage('')

    try {
      const response = await fetch(
        `${API_URL}/users/${currentUser.id}/profile-image`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to remove photo.')
      }

      const updatedUser = {
        ...currentUser,
        profile_image: null
      }

      setCurrentUser(updatedUser)
      updateStoredUser(updatedUser)

      setMessage('Profile picture removed successfully!')

    } catch (error) {
      console.error('Remove Image Error:', error)
      setMessage(error.message || 'Unable to remove photo.')
    } finally {
      setImageLoading(false)
    }
  }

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
      updateStoredUser(updatedUser)

      setEditMode(false)
      setMessage('Profile updated successfully!')

    } catch (error) {
      console.error('Profile Update Error:', error)
      setMessage(error.message || 'Unable to update profile.')
    } finally {
      setSaving(false)
    }
  }

  // CHANGE PASSWORD API
  const handleChangePassword = async (e) => {
    e.preventDefault()

    setPasswordMessage('')
    setPasswordMessageType('')

    if (!oldPassword || !newPassword || !confirmPassword) {
      setPasswordMessage('Please fill in all password fields.')
      setPasswordMessageType('error')
      return
    }

    if (newPassword.length < 6) {
      setPasswordMessage('New password must contain at least 6 characters.')
      setPasswordMessageType('error')
      return
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage('New password and confirm password do not match.')
      setPasswordMessageType('error')
      return
    }

    if (oldPassword === newPassword) {
      setPasswordMessage('New password must be different from old password.')
      setPasswordMessageType('error')
      return
    }

    const token = getUserToken()

    if (!token) {
      setPasswordMessage('Login session expired. Please login again.')
      setPasswordMessageType('error')
      return
    }

    setChangingPassword(true)

    try {
      const response = await fetch(
        `${API_URL}/change-password`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            old_password: oldPassword,
            new_password: newPassword,
            confirm_password: confirmPassword
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to change password.')
      }

      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')

      setPasswordMessage('Password changed successfully!')
      setPasswordMessageType('success')

    } catch (error) {
      console.error('Change Password Error:', error)
      setPasswordMessage(error.message || 'Unable to change password.')
      setPasswordMessageType('error')
    } finally {
      setChangingPassword(false)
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
        <span>
          <FontAwesomeIcon icon={faUser} />
        </span>
        <h2>Please Login</h2>
        <p>You need to login to view your profile.</p>
        <Link to="/login">Go to Login →</Link>
      </div>
    )
  }

  const displayName = name || username || 'User'

  const profileImageUrl = currentUser.profile_image
    ? `${API_URL}${currentUser.profile_image}`
    : null

  return (
    <div className="user-profile-page">

      <div className="user-profile-header">
        <div>
          <p className="user-profile-label">IPLX11 ACCOUNT</p>
          <h1>My Profile</h1>
          <p>Manage your personal details and cricket preferences.</p>
        </div>

        <span className="user-profile-header-icon">
          <FontAwesomeIcon icon={faUser} />
        </span>
      </div>

      <div className="user-profile-card">

        <div className="user-profile-top">

          <div className="user-profile-photo-wrapper">

            <div className="user-profile-avatar">
              {profileImageUrl ? (
                <img
                  src={profileImageUrl}
                  alt="Profile"
                  className="user-profile-photo"
                />
              ) : (
                displayName.charAt(0).toUpperCase()
              )}
            </div>

            {editMode && (
              <div className="user-profile-photo-actions">

                <button
                  type="button"
                  className="user-profile-edit-btn"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={imageLoading}
                >
                  {imageLoading ? (
                    'Uploading...'
                  ) : (
                    <>
                      <FontAwesomeIcon icon={faCamera} /> Change Photo
                    </>
                  )}
                </button>

                {profileImageUrl && (
                  <button
                    type="button"
                    className="user-profile-edit-btn"
                    onClick={handleRemoveImage}
                    disabled={imageLoading}
                  >
                    Remove Photo
                  </button>
                )}

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageSelect}
                  hidden
                />

              </div>
            )}

          </div>

          <div className="user-profile-info">
            <h2>{displayName}</h2>
            <p>{email}</p>

            <span className="user-profile-badge">
              IPLX11 MEMBER
            </span>
          </div>

          <div className="user-profile-actions">

            <button
              className="user-profile-edit-btn"
              onClick={() => {
                if (editMode) {
                  setName(currentUser.name || '')
                  setUsername(currentUser.username || '')
                  setFavouriteTeam(currentUser.favourite_team || '')
                  setFavouritePlayers(currentUser.favourite_players || [])
                }

                setEditMode(!editMode)
                setMessage('')
              }}
              type="button"
            >
              {editMode ? (
                'Cancel'
              ) : (
                <>
                  <FontAwesomeIcon icon={faPen} /> Edit Profile
                </>
              )}
            </button>

            {editMode && (
              <button
                type="submit"
                form="profile-update-form"
                className="user-profile-save-btn"
                disabled={saving}
              >
                {saving ? (
                  'SAVING...'
                ) : (
                  <>
                    <FontAwesomeIcon icon={faFloppyDisk} /> Save Changes
                  </>
                )}
              </button>
            )}

          </div>

        </div>

        {message && (
          <div className="user-profile-message">
            {message}
          </div>
        )}

        {/* PERSONAL DETAILS */}

        <section className="user-profile-section">

          <div className="user-profile-section-heading">
            <div>
              <p>ACCOUNT INFORMATION</p>
              <h3>Personal Details</h3>
            </div>
          </div>

          <form
            id="profile-update-form"
            onSubmit={handleSave}
          >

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

          </form>

        </section>

        {/* ACCOUNT SECURITY - CHANGE PASSWORD */}

        <section className="user-profile-section account-security-section">

          <div className="user-profile-section-heading">
            <div>
              <p>ACCOUNT SECURITY</p>
              <h3>Change Password</h3>
            </div>
          </div>

          <p className="account-security-description">
            Keep your IPLX11 account secure by updating your password regularly.
          </p>

          <form
            className="change-password-form"
            onSubmit={handleChangePassword}
          >

            <div className="user-profile-fields">

              <div className="user-profile-field">
                <label>Old Password</label>

                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  placeholder="Enter your current password"
                  autoComplete="current-password"
                />
              </div>

              <div className="user-profile-field">
                <label>New Password</label>

                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter new password"
                  autoComplete="new-password"
                />
              </div>

              <div className="user-profile-field">
                <label>Confirm New Password</label>

                <input
                  type={showPasswords ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm your new password"
                  autoComplete="new-password"
                />
              </div>

            </div>

            <label className="change-password-show">
              <input
                type="checkbox"
                checked={showPasswords}
                onChange={(e) => setShowPasswords(e.target.checked)}
              />
              Show passwords
            </label>

            {passwordMessage && (
              <div
                className={`change-password-message ${passwordMessageType}`}
                role="status"
              >
                {passwordMessage}
              </div>
            )}

            <div className="change-password-actions">

              <button
                type="submit"
                className="user-profile-save-btn change-password-submit"
                disabled={changingPassword}
              >
                {changingPassword ? 'CHANGING PASSWORD...' : 'Change Password'}
              </button>

              <Link
                to="/forgot-password"
                className="change-password-forgot"
              >
                Forgot Password?
              </Link>

            </div>

          </form>

        </section>

        {/* FAVOURITE IPL TEAM */}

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

        {/* FAVOURITE PLAYERS */}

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
                    favouritePlayers.includes(player) ? 'selected' : ''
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
                    <FontAwesomeIcon icon={faBaseballBatBall} /> {player}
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