import { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faGear,
  faUser,
  faShieldHalved,
  faBell,
  faLock,
  faFloppyDisk
} from '@fortawesome/free-solid-svg-icons'

const API = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/settings/`

function Settings() {

  const [settings, setSettings] = useState({
    emailNotifications: true,
    matchNotifications: true,
    userNotifications: true,
    maintenanceMode: false
  })

  const [admin, setAdmin] = useState({
    id: '',
    name: '',
    username: '',
    email: '',
    role: '',
    status: ''
  })

  const [saved, setSaved] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const getHeaders = () => {
    const token = sessionStorage.getItem('iplx11-admin-token')

    if (!token) {
      throw new Error('Admin session expired. Please login again.')
    }

    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`
    }
  }

  // LOAD SETTINGS FROM DATABASE
  const loadSettings = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(API, {
        method: 'GET',
        headers: getHeaders()
      })

      if (!response.ok) {
        throw new Error('Unable to load settings')
      }

      const data = await response.json()

      setAdmin(data.profile)

      setSettings({
        emailNotifications: Boolean(
          data.notifications.email_notifications
        ),
        matchNotifications: Boolean(
          data.notifications.match_notifications
        ),
        userNotifications: Boolean(
          data.notifications.user_notifications
        ),
        maintenanceMode: Boolean(
          data.site_settings.maintenance_mode
        )
      })

    } catch (err) {
      setError(err.message || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadSettings()
  }, [])

  // UPDATE SETTINGS
  const updateSetting = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))

    setSaved(false)
  }

  // SAVE SETTINGS TO DATABASE
  const saveSettings = async () => {
    try {
      setSaving(true)
      setError('')

      const response = await fetch(API, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify({
          email_notifications: settings.emailNotifications,
          match_notifications: settings.matchNotifications,
          user_notifications: settings.userNotifications,
          maintenance_mode: settings.maintenanceMode
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to save settings')
      }

      setSaved(true)
      alert('Settings saved successfully!')

    } catch (err) {
      setSaved(false)
      setError(err.message || 'Unable to save settings')
    } finally {
      setSaving(false)
    }
  }

  // RESET SETTINGS
  const resetSettings = async () => {
    const confirmReset = window.confirm(
      'Are you sure you want to reset all settings?'
    )

    if (!confirmReset) return

    try {
      setSaving(true)
      setError('')

      const response = await fetch(`${API}reset`, {
        method: 'POST',
        headers: getHeaders()
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to reset settings')
      }

      await loadSettings()

      setSaved(true)
      alert('Settings reset successfully!')

    } catch (err) {
      setError(err.message || 'Unable to reset settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="settings-page">
        <p>Loading settings...</p>
      </div>
    )
  }

  return (
    <div className="settings-page">

      {/* HEADER */}
      <div className="settings-header">
        <div>
          <p>ADMIN CONTROL PANEL</p>
          <h1>Settings</h1>
          <span>
            Manage your IPLX11 website preferences and account settings.
          </span>
        </div>

        <div className="settings-header-icon">
          <FontAwesomeIcon icon={faGear} />
        </div>
      </div>

      {error && (
        <div className="settings-error">
          {error}
          <button onClick={loadSettings} type="button">
            Retry
          </button>
        </div>
      )}

      {/* ADMIN PROFILE */}
      <section className="settings-card">

        <div className="settings-card-heading">
          <span>
            <FontAwesomeIcon icon={faUser} />
          </span>

          <div>
            <h2>Admin Profile</h2>
            <p>Your administrator account information.</p>
          </div>
        </div>

        <div className="settings-profile">

          <div className="settings-avatar">
            {admin.name?.charAt(0).toUpperCase() || 'A'}
          </div>

          <div>
            <h3>{admin.name}</h3>
            <p>@{admin.username}</p>

            <span>
              <FontAwesomeIcon icon={faShieldHalved} /> Administrator Account
            </span>
          </div>

        </div>

        <div className="settings-admin-details">

          <div>
            <span>Full Name</span>
            <strong>{admin.name}</strong>
          </div>

          <div>
            <span>Username</span>
            <strong>{admin.username}</strong>
          </div>

          <div>
            <span>Email Address</span>
            <strong>{admin.email}</strong>
          </div>

          <div>
            <span>Account Role</span>
            <strong>{admin.role}</strong>
          </div>

          <div>
            <span>Account ID</span>
            <strong>{admin.id}</strong>
          </div>

          <div>
            <span>Account Status</span>
            <strong>{admin.status}</strong>
          </div>

        </div>

      </section>

      {/* NOTIFICATION SETTINGS */}
      <section className="settings-card">

        <div className="settings-card-heading">
          <span>
            <FontAwesomeIcon icon={faBell} />
          </span>

          <div>
            <h2>Notification Settings</h2>
            <p>Manage admin notification preferences.</p>
          </div>
        </div>

        <div className="settings-toggle-list">

          <div className="settings-toggle-item">
            <div>
              <h3>Email Notifications</h3>
              <p>Receive important email notifications.</p>
            </div>

            <input
              type="checkbox"
              checked={settings.emailNotifications}
              onChange={e =>
                updateSetting('emailNotifications', e.target.checked)
              }
            />
          </div>

          <div className="settings-toggle-item">
            <div>
              <h3>Match Notifications</h3>
              <p>Get updates about match activities.</p>
            </div>

            <input
              type="checkbox"
              checked={settings.matchNotifications}
              onChange={e =>
                updateSetting('matchNotifications', e.target.checked)
              }
            />
          </div>

          <div className="settings-toggle-item">
            <div>
              <h3>User Notifications</h3>
              <p>Get notified about new user registrations.</p>
            </div>

            <input
              type="checkbox"
              checked={settings.userNotifications}
              onChange={e =>
                updateSetting('userNotifications', e.target.checked)
              }
            />
          </div>

        </div>

      </section>

      {/* SECURITY SETTINGS */}
      <section className="settings-card">

        <div className="settings-card-heading">
          <span>
            <FontAwesomeIcon icon={faLock} />
          </span>

          <div>
            <h2>Security & Maintenance</h2>
            <p>Manage website maintenance preferences.</p>
          </div>
        </div>

        <div className="settings-toggle-item">
          <div>
            <h3>Maintenance Mode</h3>
            <p>
              Enable this option to mark the website as under maintenance.
            </p>
          </div>

          <input
            type="checkbox"
            checked={settings.maintenanceMode}
            onChange={e =>
              updateSetting('maintenanceMode', e.target.checked)
            }
          />
        </div>

      </section>

      {/* ACTION BUTTONS */}
      <div className="settings-actions">

        <button
          className="settings-reset-btn"
          onClick={resetSettings}
          type="button"
          disabled={saving}
        >
          {saving ? 'Please wait...' : 'Reset Settings'}
        </button>

        <button
          className="settings-save-btn"
          onClick={saveSettings}
          type="button"
          disabled={saving}
        >
          <FontAwesomeIcon icon={faFloppyDisk} />
          {' '}{saving ? 'Saving...' : 'Save Settings'}
        </button>

      </div>

    </div>
  )
}

export default Settings