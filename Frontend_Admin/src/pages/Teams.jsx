import { useState, useEffect } from 'react'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/teams/`

// Existing team data - retained for other imports
export const teams = [
  { id: 1, name: 'Chennai Super Kings', short: 'CSK', city: 'Chennai', ground: 'M. A. Chidambaram Stadium', titles: 5, emoji: '🦁' },
  { id: 2, name: 'Mumbai Indians', short: 'MI', city: 'Mumbai', ground: 'Wankhede Stadium', titles: 5, emoji: '🔵' },
  { id: 3, name: 'Royal Challengers Bengaluru', short: 'RCB', city: 'Bengaluru', ground: 'M. Chinnaswamy Stadium', titles: 1, emoji: '👑' },
  { id: 4, name: 'Kolkata Knight Riders', short: 'KKR', city: 'Kolkata', ground: 'Eden Gardens', titles: 3, emoji: '🏇' },
  { id: 5, name: 'Sunrisers Hyderabad', short: 'SRH', city: 'Hyderabad', ground: 'Rajiv Gandhi Stadium', titles: 1, emoji: '🦅' },
  { id: 6, name: 'Rajasthan Royals', short: 'RR', city: 'Jaipur', ground: 'Sawai Mansingh Stadium', titles: 1, emoji: '👑' },
  { id: 7, name: 'Delhi Capitals', short: 'DC', city: 'Delhi', ground: 'Arun Jaitley Stadium', titles: 0, emoji: '🏏' },
  { id: 8, name: 'Punjab Kings', short: 'PBKS', city: 'Punjab', ground: 'New PCA Stadium', titles: 0, emoji: '🐯' },
  { id: 9, name: 'Gujarat Titans', short: 'GT', city: 'Ahmedabad', ground: 'Narendra Modi Stadium', titles: 1, emoji: '🛡️' },
  { id: 10, name: 'Lucknow Super Giants', short: 'LSG', city: 'Lucknow', ground: 'BRSABV Ekana Stadium', titles: 0, emoji: '🦅' },
]

const emojiMap = {
  CSK: '🦁',
  MI: '🔵',
  RCB: '👑',
  KKR: '🏇',
  SRH: '🦅',
  RR: '👑',
  DC: '🏏',
  PBKS: '🐯',
  GT: '🛡️',
  LSG: '🦅',
}

const emptyTeam = {
  name: '',
  short: '',
  city: '',
  ground: '',
  titles: 0,
  emoji: '🏏',
}

function Teams() {
  const [teamList, setTeamList] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const [search, setSearch] = useState('')
  const [cityFilter, setCityFilter] = useState('All')
  const [sortBy, setSortBy] = useState('default')

  const [showForm, setShowForm] = useState(false)
  const [editingTeam, setEditingTeam] = useState(null)
  const [selectedTeam, setSelectedTeam] = useState(null)
  const [formData, setFormData] = useState(emptyTeam)

  // ADMIN TOKEN
  const getAdminToken = () => {
    const token = sessionStorage.getItem('iplx11-admin-token')

    if (!token) {
      throw new Error('Admin token not found. Please login again.')
    }

    return token
  }

  // CONVERT DATABASE DATA TO FRONTEND FORMAT
  const formatTeam = team => ({
    id: team.id,
    name: team.name,
    short: team.short_name,
    city: team.city || '',
    ground: team.ground || '',
    titles: Number(team.titles || 0),
    emoji: emojiMap[team.short_name] || '🏏',
  })

  // FETCH TEAMS FROM DATABASE
  const fetchTeams = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(API_URL)

      if (!response.ok) {
        throw new Error('Unable to fetch teams from database.')
      }

      const data = await response.json()

      setTeamList((data.teams || []).map(formatTeam))
    } catch (err) {
      setError(err.message || 'Something went wrong while loading teams.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTeams()
  }, [])

  const cities = [
    ...new Set(teamList.map(team => team.city).filter(Boolean)),
  ].sort()

  const filteredTeams = teamList.filter(team => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      team.name.toLowerCase().includes(searchText) ||
      team.short.toLowerCase().includes(searchText) ||
      team.city.toLowerCase().includes(searchText)

    const matchesCity =
      cityFilter === 'All' || team.city === cityFilter

    return matchesSearch && matchesCity
  })

  const sortedTeams = [...filteredTeams].sort((a, b) => {
    switch (sortBy) {
      case 'name-asc':
        return a.name.localeCompare(b.name)

      case 'name-desc':
        return b.name.localeCompare(a.name)

      case 'titles-high':
        return b.titles - a.titles

      case 'titles-low':
        return a.titles - b.titles

      default:
        return 0
    }
  })

  const totalTitles = teamList.reduce(
    (total, team) => total + Number(team.titles), 0
  )

  // OPEN ADD TEAM FORM
  const handleAddTeam = () => {
    setEditingTeam(null)
    setFormData(emptyTeam)
    setShowForm(true)
  }

  // OPEN EDIT TEAM FORM
  const handleEditTeam = team => {
    setEditingTeam(team.id)

    setFormData({
      name: team.name,
      short: team.short,
      city: team.city,
      ground: team.ground,
      titles: team.titles,
      emoji: team.emoji,
    })

    setShowForm(true)
    setSelectedTeam(null)
  }

  // HANDLE INPUT CHANGES
  const handleChange = e => {
    const { name, value } = e.target

    setFormData(prev => ({
      ...prev,
      [name]: name === 'titles' ? Number(value) : value,
    }))
  }

  // SAVE TEAM TO DATABASE
  const handleSubmit = async e => {
    e.preventDefault()

    try {
      setSaving(true)
      setError('')

      const token = getAdminToken()

      const teamData = {
        name: formData.name.trim(),
        short_name: formData.short.trim().toUpperCase(),
        city: formData.city.trim(),
        ground: formData.ground.trim(),
        titles: Number(formData.titles),
      }

      const url = editingTeam
        ? `${API_URL}${editingTeam}`
        : API_URL

      const method = editingTeam ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(teamData),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || 'Unable to save team.'
        )
      }

      setShowForm(false)
      setEditingTeam(null)
      setFormData(emptyTeam)

      await fetchTeams()

      alert(
        editingTeam
          ? 'Team updated successfully!'
          : 'Team added successfully!'
      )
    } catch (err) {
      alert(err.message || 'Something went wrong.')
    } finally {
      setSaving(false)
    }
  }

  // DELETE TEAM FROM DATABASE
  const handleDeleteTeam = async id => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this team?'
    )

    if (!confirmDelete) return

    try {
      setError('')

      const token = getAdminToken()

      const response = await fetch(`${API_URL}${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || data.message || 'Unable to delete team.'
        )
      }

      setSelectedTeam(null)

      await fetchTeams()

      alert('Team deleted successfully!')
    } catch (err) {
      alert(err.message || 'Something went wrong.')
    }
  }

  // RESET FILTERS
  const resetFilters = () => {
    setSearch('')
    setCityFilter('All')
    setSortBy('default')
  }

  return (
    <div className="teams-page">

      {/* HEADING */}
      <div className="teams-heading">
        <p>IPL ADMIN PANEL</p>
        <h1>MANAGE TEAMS</h1>
        <span>Manage all IPL franchises from one place.</span>
      </div>

      {/* ADD TEAM BUTTON */}
      <div style={{ marginBottom: '25px' }}>
        <button
          type="button"
          onClick={handleAddTeam}
          style={{
            padding: '12px 22px',
            cursor: 'pointer',
            border: 'none',
            borderRadius: '8px',
            fontWeight: 'bold',
          }}
        >
          + Add New Team
        </button>
      </div>

      {/* LOADING */}
      {loading && (
        <div style={{ padding: '20px', textAlign: 'center' }}>
          Loading teams from database...
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div style={{ padding: '15px', color: '#ff5555' }}>
          {error}
          <button
            type="button"
            onClick={fetchTeams}
            style={{ marginLeft: '12px', cursor: 'pointer' }}
          >
            Retry
          </button>
        </div>
      )}

      {!loading && (
        <>
          {/* TEAM STATISTICS */}
          <div className="teams-stats">
            <div className="teams-stat-card">
              <h2>{teamList.length}</h2>
              <p>TOTAL TEAMS</p>
            </div>

            <div className="teams-stat-card">
              <h2>{totalTitles}</h2>
              <p>TOTAL TITLES</p>
            </div>

            <div className="teams-stat-card">
              <h2>
                {teamList.filter(team => team.titles > 0).length}
              </h2>
              <p>CHAMPION TEAMS</p>
            </div>
          </div>

          {/* SEARCH AND FILTER */}
          <div className="teams-controls">
            <input
              type="text"
              placeholder="Search team name, city or short name..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

            <select
              value={cityFilter}
              onChange={e => setCityFilter(e.target.value)}
            >
              <option value="All">All Cities</option>

              {cities.map(city => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={e => setSortBy(e.target.value)}
            >
              <option value="default">Sort By</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
              <option value="titles-high">Most IPL Titles</option>
              <option value="titles-low">Least IPL Titles</option>
            </select>

            <button
              type="button"
              onClick={resetFilters}
              className="teams-reset-btn"
            >
              Reset Filters
            </button>
          </div>

          <div className="teams-result-count">
            Showing {sortedTeams.length} of {teamList.length} teams
          </div>

          {/* TEAM CARDS */}
          <div className="teams-grid">
            {sortedTeams.length > 0 ? (
              sortedTeams.map(team => (
                <div className="team-card" key={team.id}>
                  <div className="team-logo">
                    {team.emoji}
                  </div>

                  <div className="team-info">
                    <span className="team-short">
                      {team.short}
                    </span>

                    <h2>{team.name}</h2>

                    <p>📍 {team.city}</p>
                    <p>🏟️ {team.ground}</p>

                    <div className="team-titles">
                      🏆 IPL Titles: {team.titles}
                    </div>

                    <div className="team-admin-buttons">
                      <button
                        type="button"
                        onClick={() => setSelectedTeam(team)}
                      >
                        View Team
                      </button>

                      <button
                        type="button"
                        onClick={() => handleEditTeam(team)}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteTeam(team.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="teams-empty">
                <h2>No Teams Found!</h2>
                <p>Try another team name or filter.</p>

                <button type="button" onClick={resetFilters}>
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* ADD / EDIT TEAM FORM */}
      {showForm && (
        <div
          style={modalOverlay}
          onClick={() => !saving && setShowForm(false)}
        >
          <div
            style={modalBox}
            onClick={e => e.stopPropagation()}
          >
            <h2>
              {editingTeam ? 'Edit Team' : 'Add New Team'}
            </h2>

            <form onSubmit={handleSubmit}>
              <label>Team Name</label>
              <input
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter team name"
                required
              />

              <label>Short Name</label>
              <input
                name="short"
                value={formData.short}
                onChange={handleChange}
                placeholder="Example: CSK"
                required
              />

              <label>City</label>
              <input
                name="city"
                value={formData.city}
                onChange={handleChange}
                placeholder="Enter city"
                required
              />

              <label>Home Ground</label>
              <input
                name="ground"
                value={formData.ground}
                onChange={handleChange}
                placeholder="Enter stadium name"
                required
              />

              <label>IPL Titles</label>
              <input
                type="number"
                name="titles"
                value={formData.titles}
                onChange={handleChange}
                min="0"
                required
              />

              <label>Team Emoji</label>
              <input
                name="emoji"
                value={formData.emoji}
                onChange={handleChange}
                required
              />

              <div style={buttonGroup}>
                <button type="submit" disabled={saving}>
                  {saving
                    ? 'Saving...'
                    : editingTeam
                      ? 'Save Changes'
                      : 'Add Team'}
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

      {/* VIEW TEAM DETAILS */}
      {selectedTeam && (
        <div
          style={modalOverlay}
          onClick={() => setSelectedTeam(null)}
        >
          <div
            style={modalBox}
            onClick={e => e.stopPropagation()}
          >
            <div style={{ textAlign: 'center' }}>
              <h1 style={{ fontSize: '55px' }}>
                {selectedTeam.emoji}
              </h1>

              <h2>{selectedTeam.name}</h2>
              <p>{selectedTeam.short}</p>
            </div>

            <hr style={{ margin: '20px 0' }} />

            <h3>Team Information</h3>

            <p><strong>Team ID:</strong> {selectedTeam.id}</p>
            <p><strong>Team Name:</strong> {selectedTeam.name}</p>
            <p><strong>Short Name:</strong> {selectedTeam.short}</p>
            <p><strong>City:</strong> {selectedTeam.city}</p>
            <p><strong>Home Ground:</strong> {selectedTeam.ground}</p>
            <p><strong>IPL Titles:</strong> {selectedTeam.titles}</p>

            <div style={buttonGroup}>
              <button
                type="button"
                onClick={() => handleEditTeam(selectedTeam)}
              >
                ✏️ Edit Team
              </button>

              <button
                type="button"
                onClick={() => setSelectedTeam(null)}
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

const modalOverlay = {
  position: 'fixed',
  inset: 0,
  background: 'rgba(0,0,0,0.75)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 1000,
  padding: '20px',
}

const modalBox = {
  background: '#171717',
  color: 'white',
  padding: '25px',
  borderRadius: '12px',
  width: '100%',
  maxWidth: '480px',
  maxHeight: '85vh',
  overflowY: 'auto',
}

const buttonGroup = {
  display: 'flex',
  gap: '10px',
  marginTop: '20px',
  flexWrap: 'wrap',
}

export default Teams