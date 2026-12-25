import { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faPlus,
  faMagnifyingGlass,
  faLandmark,
  faCalendarDays,
  faEye,
  faPen,
  faTrash,
  faRotate
} from '@fortawesome/free-solid-svg-icons'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/matches/`

const emptyMatch = {
  tournament: 'IPL 2026',
  team1: '',
  team2: '',
  status: 'UPCOMING',
  score1: '',
  score2: '',
  overs1: '',
  overs2: '',
  date: '',
  time: '',
  venue: '',
  result: '',
}

function formatDateForInput(date) {
  if (!date) return ''

  const parsed = new Date(date)

  if (isNaN(parsed.getTime())) {
    const parts = date.split(' ')

    if (parts.length === 3) {
      const months = {
        Jan: '01', Feb: '02', Mar: '03',
        Apr: '04', May: '05', Jun: '06',
        Jul: '07', Aug: '08', Sep: '09',
        Oct: '10', Nov: '11', Dec: '12',
      }

      const month = months[parts[1]]

      if (month) {
        return `${parts[2]}-${month}-${parts[0].padStart(2, '0')}`
      }
    }

    return ''
  }

  return parsed.toISOString().split('T')[0]
}

function Matches() {
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [selectedMatch, setSelectedMatch] = useState(null)

  const [formData, setFormData] = useState(emptyMatch)

  // GET ADMIN TOKEN
  const getAdminToken = () => {
    const token = sessionStorage.getItem('iplx11-admin-token')

    if (!token) {
      throw new Error('Admin token not found. Please login again.')
    }

    return token
  }

  // FETCH MATCHES FROM DATABASE
  const fetchMatches = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(API_URL)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to load matches.')
      }

      setMatches(data.matches || [])
    } catch (err) {
      setError(err.message || 'Unable to connect to backend.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMatches()
  }, [])

  // FILTER MATCHES
  const filteredMatches = matches.filter(match => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      (match.team1 || '').toLowerCase().includes(searchText) ||
      (match.team2 || '').toLowerCase().includes(searchText) ||
      (match.venue || '').toLowerCase().includes(searchText)

    const matchesStatus =
      statusFilter === 'ALL' || match.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const liveCount = matches.filter(
    match => match.status === 'LIVE'
  ).length

  const upcomingCount = matches.filter(
    match => match.status === 'UPCOMING'
  ).length

  const completedCount = matches.filter(
    match => match.status === 'COMPLETED'
  ).length

  // HANDLE INPUT
  const handleChange = e => {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: value,
    }))
  }

  // OPEN ADD FORM
  const handleAdd = () => {
    setEditingId(null)
    setFormData({ ...emptyMatch })
    setShowForm(true)
  }

  // OPEN EDIT FORM
  const handleEdit = match => {
    setEditingId(match.id)

    setFormData({
      ...emptyMatch,
      ...match,
      date: formatDateForInput(match.date),
    })

    setSelectedMatch(null)
    setShowForm(true)
  }

  // ADD / UPDATE MATCH
  const handleSubmit = async e => {
    e.preventDefault()

    if (
      formData.team1.trim().toLowerCase() ===
      formData.team2.trim().toLowerCase()
    ) {
      alert('Please select different teams.')
      return
    }

    try {
      setSaving(true)
      setError('')

      const token = getAdminToken()

      const matchData = {
        ...formData,
        status: formData.status.toUpperCase(),
      }

      const url = editingId
        ? `${API_URL}${editingId}`
        : API_URL

      const method = editingId ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(matchData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to save match.')
      }

      setShowForm(false)
      setEditingId(null)
      setFormData({ ...emptyMatch })

      await fetchMatches()

      alert(
        editingId
          ? 'Match updated successfully!'
          : 'Match added successfully!'
      )
    } catch (err) {
      alert(err.message || 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  // DELETE MATCH
  const handleDelete = async id => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this match?'
    )

    if (!confirmDelete) return

    try {
      const token = getAdminToken()

      const response = await fetch(`${API_URL}${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to delete match.')
      }

      setSelectedMatch(null)
      await fetchMatches()

      alert('Match deleted successfully!')
    } catch (err) {
      alert(err.message || 'Something went wrong.')
    }
  }

  // UPDATE MATCH STATUS
  const handleStatusChange = async (id, status) => {
    const match = matches.find(item => item.id === id)

    if (!match) return

    try {
      const token = getAdminToken()

      const response = await fetch(`${API_URL}${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          tournament: match.tournament,
          team1: match.team1,
          team2: match.team2,
          status,
          score1: match.score1 || '',
          score2: match.score2 || '',
          overs1: match.overs1 || '',
          overs2: match.overs2 || '',
          date: match.date || '',
          time: match.time || '',
          venue: match.venue || '',
          result: match.result || '',
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to update status.')
      }

      await fetchMatches()
    } catch (err) {
      alert(err.message || 'Unable to update match status.')
    }
  }

  return (
    <div className="matches-page">

      <div className="teams-heading">
        <p>IPL ADMIN PANEL</p>
        <h1>MATCH CENTER</h1>
        <span>Manage IPL matches, scores and results.</span>
      </div>

      <div className="add-match-wrapper">
        <button
          type="button"
          className="add-match-btn"
          onClick={handleAdd}
        >
          <FontAwesomeIcon icon={faPlus} />
          {' '}ADD NEW MATCH
        </button>
      </div>

      {error && (
        <div style={{ color: '#ff5555', padding: '12px' }}>
          {error}
          <button
            type="button"
            onClick={fetchMatches}
            style={{ marginLeft: '10px' }}
          >
            <FontAwesomeIcon icon={faRotate} /> Retry
          </button>
        </div>
      )}

      {loading ? (
        <p style={{ textAlign: 'center', padding: '25px' }}>
          Loading matches from database...
        </p>
      ) : (
        <>
          <div className="teams-stats">
            <div className="teams-stat-card">
              <h2>{matches.length}</h2>
              <p>TOTAL MATCHES</p>
            </div>

            <div className="teams-stat-card">
              <h2>{liveCount}</h2>
              <p>LIVE MATCHES</p>
            </div>

            <div className="teams-stat-card">
              <h2>{upcomingCount}</h2>
              <p>UPCOMING</p>
            </div>

            <div className="teams-stat-card">
              <h2>{completedCount}</h2>
              <p>COMPLETED</p>
            </div>
          </div>

          <div className="teams-controls">
            <div className="admin-match-search">
              <FontAwesomeIcon icon={faMagnifyingGlass} />
              <input
                type="text"
                placeholder="Search team or venue..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
            >
              <option value="ALL">All Matches</option>
              <option value="LIVE">Live</option>
              <option value="UPCOMING">Upcoming</option>
              <option value="COMPLETED">Completed</option>
            </select>
          </div>

          <div className="teams-result-count">
            Showing {filteredMatches.length} of {matches.length} matches
          </div>

          <div className="matches-grid">
            {filteredMatches.length > 0 ? (
              filteredMatches.map(match => (
                <div className="match-admin-card" key={match.id}>
                  <div className="match-admin-header">
                    <span>{match.tournament}</span>

                    <span className={`match-status ${(match.status || '').toLowerCase()}`}>
                      {match.status}
                    </span>
                  </div>

                  <div className="match-admin-teams">
                    <h2>{match.team1}</h2>
                    <span>VS</span>
                    <h2>{match.team2}</h2>
                  </div>

                  <div className="match-admin-scores">
                    <p>
                      {match.score1 || 'Not started'}
                      {match.overs1 && ` (${match.overs1})`}
                    </p>

                    <p>
                      {match.score2 || 'Not started'}
                      {match.overs2 && ` (${match.overs2})`}
                    </p>
                  </div>

                  <p>
                    <FontAwesomeIcon icon={faLandmark} /> {match.venue}
                  </p>

                  {match.date && (
                    <p>
                      <FontAwesomeIcon icon={faCalendarDays} />{' '}
                      {match.date} | {match.time}
                    </p>
                  )}

                  {match.result && (
                    <p className="match-result">
                      {match.result}
                    </p>
                  )}

                  <div className="match-admin-actions">
                    <button
                      type="button"
                      onClick={() => setSelectedMatch(match)}
                    >
                      <FontAwesomeIcon icon={faEye} /> View
                    </button>

                    <button
                      type="button"
                      onClick={() => handleEdit(match)}
                    >
                      <FontAwesomeIcon icon={faPen} /> Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(match.id)}
                    >
                      <FontAwesomeIcon icon={faTrash} /> Delete
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="teams-empty">
                <h2>No Matches Found</h2>
                <p>Try changing your search or filter.</p>
              </div>
            )}
          </div>
        </>
      )}

      {/* ADD / EDIT MATCH FORM */}
      {showForm && (
        <div
          className="match-modal-overlay"
          onClick={() => !saving && setShowForm(false)}
        >
          <div
            className="match-modal"
            onClick={e => e.stopPropagation()}
          >
            <h2>
              {editingId ? 'Edit Match' : 'Add New Match'}
            </h2>

            <form onSubmit={handleSubmit}>
              <label>Tournament</label>
              <input
                name="tournament"
                value={formData.tournament}
                onChange={handleChange}
                required
              />

              <label>Team 1</label>
              <input
                name="team1"
                value={formData.team1}
                onChange={handleChange}
                placeholder="Example: CSK"
                required
              />

              <label>Team 2</label>
              <input
                name="team2"
                value={formData.team2}
                onChange={handleChange}
                placeholder="Example: MI"
                required
              />

              <label>Match Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="UPCOMING">Upcoming</option>
                <option value="LIVE">Live</option>
                <option value="COMPLETED">Completed</option>
              </select>

              <label>Team 1 Score</label>
              <input
                name="score1"
                value={formData.score1}
                onChange={handleChange}
                placeholder="Example: 185/4"
              />

              <label>Team 1 Overs</label>
              <input
                name="overs1"
                value={formData.overs1}
                onChange={handleChange}
                placeholder="Example: 20 Overs"
              />

              <label>Team 2 Score</label>
              <input
                name="score2"
                value={formData.score2}
                onChange={handleChange}
                placeholder="Example: 142/6"
              />

              <label>Team 2 Overs</label>
              <input
                name="overs2"
                value={formData.overs2}
                onChange={handleChange}
                placeholder="Example: 16.2 Overs"
              />

              <label>Match Date</label>
              <input
                name="date"
                type="date"
                value={formData.date}
                onChange={handleChange}
              />

              <label>Match Time</label>
              <input
                name="time"
                value={formData.time}
                onChange={handleChange}
                placeholder="Example: 7:30 PM"
              />

              <label>Venue</label>
              <input
                name="venue"
                value={formData.venue}
                onChange={handleChange}
                placeholder="Enter stadium"
                required
              />

              <label>Match Result / Description</label>
              <textarea
                name="result"
                value={formData.result}
                onChange={handleChange}
                placeholder="Enter match result or live update"
                rows="3"
              />

              <div className="match-form-buttons">
                <button type="submit" disabled={saving}>
                  {saving
                    ? 'Saving...'
                    : editingId
                      ? 'Save Changes'
                      : 'Add Match'}
                </button>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW MATCH */}
      {selectedMatch && (
        <div
          className="match-modal-overlay"
          onClick={() => setSelectedMatch(null)}
        >
          <div
            className="match-modal"
            onClick={e => e.stopPropagation()}
          >
            <h2>Match Details</h2>

            <h3>
              {selectedMatch.team1} VS {selectedMatch.team2}
            </h3>

            <p><strong>Tournament:</strong> {selectedMatch.tournament}</p>
            <p><strong>Status:</strong> {selectedMatch.status}</p>
            <p><strong>Team 1 Score:</strong> {selectedMatch.score1 || '-'}</p>
            <p><strong>Team 1 Overs:</strong> {selectedMatch.overs1 || '-'}</p>
            <p><strong>Team 2 Score:</strong> {selectedMatch.score2 || '-'}</p>
            <p><strong>Team 2 Overs:</strong> {selectedMatch.overs2 || '-'}</p>
            <p>
              <strong>Venue:</strong>{' '}
              <FontAwesomeIcon icon={faLandmark} /> {selectedMatch.venue}
            </p>
            <p>
              <strong>Date:</strong>{' '}
              <FontAwesomeIcon icon={faCalendarDays} />{' '}
              {selectedMatch.date || '-'}
            </p>
            <p><strong>Time:</strong> {selectedMatch.time || '-'}</p>
            <p><strong>Result:</strong> {selectedMatch.result || '-'}</p>

            <div className="match-form-buttons">
              <button
                type="button"
                onClick={() => handleEdit(selectedMatch)}
              >
                <FontAwesomeIcon icon={faPen} /> Edit Match
              </button>

              <button
                type="button"
                onClick={() => setSelectedMatch(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Matches