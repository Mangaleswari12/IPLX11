import { useState } from 'react'
import { usePlayers } from '../context/PlayerContext'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faPlus,
  faMagnifyingGlass,
  faPen,
  faTrash
} from '@fortawesome/free-solid-svg-icons'

function ManagePlayers() {
  const {
    players,
    loading,
    error,
    addPlayer,
    updatePlayer,
    deletePlayer
  } = usePlayers()

  const emptyForm = {
    name: '',
    country: '',
    role: 'Batter',
    jersey: '',
    team: '',
    image: ''
  }

  const [form, setForm] = useState(emptyForm)
  const [editId, setEditId] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(false)

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    })
  }

  const handleAdd = () => {
    setForm(emptyForm)
    setEditId(null)
    setShowForm(true)
  }

  const handleEdit = (player) => {
    setForm({
      name: player.name || '',
      country: player.country || '',
      role: player.role || 'Batter',
      jersey: player.jersey ?? '',
      team: player.team || '',
      image: player.image || ''
    })

    setEditId(player.id)
    setShowForm(true)

    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // ADD / UPDATE PLAYER
  const handleSubmit = async (e) => {
    e.preventDefault()

    const playerData = {
      ...form,
      jersey: Number(form.jersey)
    }

    try {
      setSaving(true)

      if (editId !== null) {
        await updatePlayer(editId, playerData)
        alert('Player Updated Successfully!')
      } else {
        await addPlayer({
          ...playerData,
          stats: {
            international: {
              test: {
                batting: {},
                bowling: {},
                fielding: {}
              },
              odi: {
                batting: {},
                bowling: {},
                fielding: {}
              },
              t20i: {
                batting: {},
                bowling: {},
                fielding: {}
              }
            },
            ipl: {
              batting: {},
              bowling: {},
              fielding: {}
            },
            achievements: {
              internationalTitles: [],
              specialRecords: []
            }
          }
        })

        alert('Player Added Successfully!')
      }

      setForm(emptyForm)
      setEditId(null)
      setShowForm(false)
    } catch (err) {
      alert(err.message || 'Player operation failed!')
      console.error('Player Save Error:', err)
    } finally {
      setSaving(false)
    }
  }

  // DELETE PLAYER
  const handleDelete = async (player) => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete ${player.name}?`
    )

    if (!confirmDelete) return

    try {
      await deletePlayer(player.id)
      alert('Player Deleted Successfully!')
    } catch (err) {
      alert(err.message || 'Player deletion failed!')
      console.error('Player Delete Error:', err)
    }
  }

  const filteredPlayers = players.filter((player) =>
    player.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="players-page">

      <div className="players-heading">
        <p>HELI7 ADMIN PANEL</p>
        <h1>MANAGE PLAYERS</h1>
        <span>Add, edit and manage cricket players.</span>

        <button
          className="admin-submit-btn"
          onClick={handleAdd}
          type="button"
        >
          <FontAwesomeIcon icon={faPlus} />
          {' '}ADD NEW PLAYER
        </button>
      </div>

      {error && (
        <div className="no-players">
          <p>Unable to load players: {error}</p>
        </div>
      )}

      {showForm && (
        <div className="admin-form-card">
          <h2>{editId !== null ? 'EDIT PLAYER' : 'ADD NEW PLAYER'}</h2>

          <form onSubmit={handleSubmit}>
            <div className="admin-form-grid">

              <input
                type="text"
                name="name"
                placeholder="Player Name"
                value={form.name}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="country"
                placeholder="Country"
                value={form.country}
                onChange={handleChange}
                required
              />

              <select
                name="role"
                value={form.role}
                onChange={handleChange}
              >
                <option>Batter</option>
                <option>Bowler</option>
                <option>All Rounder</option>
                <option>Wicketkeeper Batter</option>
              </select>

              <input
                type="number"
                name="jersey"
                placeholder="Jersey Number"
                value={form.jersey}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="team"
                placeholder="Team"
                value={form.team}
                onChange={handleChange}
                required
              />

              <input
                type="text"
                name="image"
                placeholder="Player Image URL"
                value={form.image}
                onChange={handleChange}
                required
              />

            </div>

            {form.image && (
              <div style={{ marginTop: '15px' }}>
                <p>Image Preview:</p>
                <img
                  src={form.image}
                  alt="Player Preview"
                  style={{
                    width: '120px',
                    height: '120px',
                    objectFit: 'cover',
                    borderRadius: '10px',
                    marginTop: '10px'
                  }}
                  onError={(e) => {
                    e.target.style.display = 'none'
                  }}
                />
              </div>
            )}

            <div className="admin-form-buttons">
              <button
                type="submit"
                className="admin-submit-btn"
                disabled={saving}
              >
                {saving
                  ? 'PLEASE WAIT...'
                  : editId !== null
                    ? 'UPDATE PLAYER'
                    : 'ADD PLAYER'}
              </button>

              <button
                type="button"
                className="admin-cancel-btn"
                disabled={saving}
                onClick={() => {
                  setShowForm(false)
                  setEditId(null)
                  setForm(emptyForm)
                }}
              >
                CANCEL
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="player-filters">
        <div className="admin-player-search">
          <FontAwesomeIcon icon={faMagnifyingGlass} />
          <input
            type="text"
            placeholder="Search player name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="no-players">
          <h2>Loading Players...</h2>
        </div>
      ) : (
        <div className="players-grid">
          {filteredPlayers.length > 0 ? (
            filteredPlayers.map((player) => (
              <div className="player-card" key={player.id}>

                <div className="player-image">
                  <img
                    src={player.image}
                    alt={player.name}
                  />
                </div>

                <div className="player-info">
                  <h2>{player.name}</h2>
                  <p>{player.country}</p>
                  <span>{player.role}</span>

                  <div className="player-details">
                    <span>Jersey: {player.jersey}</span>
                    <span>{player.team}</span>
                  </div>
                </div>

                <div className="admin-player-actions">
                  <button
                    className="admin-edit-btn"
                    onClick={() => handleEdit(player)}
                    type="button"
                  >
                    <FontAwesomeIcon icon={faPen} /> EDIT
                  </button>

                  <button
                    className="admin-delete-btn"
                    onClick={() => handleDelete(player)}
                    type="button"
                  >
                    <FontAwesomeIcon icon={faTrash} /> DELETE
                  </button>
                </div>

              </div>
            ))
          ) : (
            <div className="no-players">
              <h2>No Players Found!</h2>
            </div>
          )}
        </div>
      )}

    </div>
  )
}

export default ManagePlayers