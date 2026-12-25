import { useState, useEffect, useCallback } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBaseballBatBall,
  faRotate,
  faGavel,
  faWallet,
  faTrophy,
  faUpload,
  faPen,
  faTrash,
  faCalendarDays,
  faClock,
  faFloppyDisk,
  faRightLeft
} from '@fortawesome/free-solid-svg-icons'

const API = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/ipl-2027`

// Admin API requests require the logged-in admin JWT.
const getAdminToken = () => {
  const token = sessionStorage.getItem('iplx11-admin-token')
  if (!token) throw new Error('Admin token not found. Please login again.')
  return token
}

const adminHeaders = () => ({
  'Content-Type': 'application/json',
  Authorization: `Bearer ${getAdminToken()}`
})

const teams = [
  'CSK', 'DC', 'GT', 'KKR', 'LSG',
  'MI', 'PBKS', 'RR', 'RCB', 'SRH'
]

function IPL2027() {
  const [activeTab, setActiveTab] = useState('retained')

  const [retained, setRetained] = useState([])
  const [released, setReleased] = useState([])
  const [purse, setPurse] = useState([])
  const [trades, setTrades] = useState([])
  const [auctionResults, setAuctionResults] = useState([])

  const [retainedRecords, setRetainedRecords] = useState([])
  const [releasedRecords, setReleasedRecords] = useState([])

  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const [season, setSeason] = useState({
    date: '2027-03-27',
    time: '19:30',
    venue: 'To be announced'
  })

  const [team, setTeam] = useState('CSK')
  const [playerName, setPlayerName] = useState('')
  const [search, setSearch] = useState('')
  const [editingPlayer, setEditingPlayer] = useState(null)

  const [tradePlayer, setTradePlayer] = useState('')
  const [fromTeam, setFromTeam] = useState('CSK')
  const [toTeam, setToTeam] = useState('MI')
  const [tradeDate, setTradeDate] = useState('')
  const [editingTrade, setEditingTrade] = useState(null)

  const [editingPurse, setEditingPurse] = useState(null)
  const [purseForm, setPurseForm] = useState({})

  // AUCTION RESULTS FORM

  const emptyAuctionForm = {
    player_name: '',
    team: 'CSK',
    price: '',
    status: 'Sold',
    sort_order: 0
  }

  const [auctionForm, setAuctionForm] = useState(emptyAuctionForm)
  const [editingAuctionResult, setEditingAuctionResult] = useState(null)

  // =========================
  // LOAD DATA FROM BACKEND
  // =========================

  const loadTrackerData = useCallback(async () => {
    try {
      setLoading(true)
      setApiError('')

      const endpoints = [
        '/retained',
        '/retained/manage',
        '/released',
        '/released/manage',
        '/trades',
        '/purse',
        '/auction-results',
        '/season-settings'
      ]

      const responses = await Promise.all(
        endpoints.map(endpoint =>
          fetch(`${API}${endpoint}`, {
            headers: {
              Authorization: `Bearer ${getAdminToken()}`
            }
          })
        )
      )

      if (responses.some(response => !response.ok)) {
        throw new Error('Unable to load IPL 2027 data')
      }

      const data = await Promise.all(
        responses.map(response => response.json())
      )

      setRetained(data[0])
      setRetainedRecords(data[1])

      setReleased(data[2])
      setReleasedRecords(data[3])

      setTrades(data[4].map(item => ({
        id: item.id,
        player: item.player,
        from: item.fromTeam,
        to: item.toTeam,
        date: item.date
      })))

      setPurse(data[5].map(item => ({
        ...item,
        spent: Number(item.spent),
        remaining: Number(item.remaining),
        overseasSlots: Number(item.overseasSlots)
      })))

      setAuctionResults(data[6])

      setSeason({
        date: data[7].season_start_date,
        time: data[7].season_start_time.slice(0, 5),
        venue: data[7].season_venue
      })

    } catch (error) {
      console.error(error)
      setApiError(error.message || 'Backend connection failed')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadTrackerData()
  }, [loadTrackerData])

  // =========================
  // MESSAGE
  // =========================

  const showSuccess = (message) => {
    setSuccessMessage(message)

    setTimeout(() => {
      setSuccessMessage('')
    }, 3000)
  }

  // =========================
  // CURRENT PLAYER LIST
  // =========================

  const currentPlayers =
    activeTab === 'retained' ? retained :
    activeTab === 'released' ? released : []

  const currentRecords =
    activeTab === 'retained' ? retainedRecords : releasedRecords

  const selectedTeamPlayers =
    currentPlayers.find(item => item.team === team)?.players || []

  const selectedTeamRecords = currentRecords.filter(
    item => item.team === team
  )

  const filteredPlayers = selectedTeamPlayers
    .map((player, index) => ({
      player,
      index,
      record: selectedTeamRecords.find(
        item => item.player_name === player
      )
    }))
    .filter(item =>
      item.player.toLowerCase().includes(search.toLowerCase())
    )

  // =========================
  // ADD PLAYER
  // =========================

  const addPlayer = async () => {
    if (!playerName.trim()) {
      alert('Enter player name')
      return
    }

    try {
      const endpoint = activeTab === 'retained'
        ? '/retained'
        : '/released'

      const body = {
        team,
        player_name: playerName.trim(),
        is_overseas: false,
        sort_order: selectedTeamRecords.length + 1
      }

      if (activeTab === 'retained') {
        body.is_traded = false
      }

      const response = await fetch(`${API}${endpoint}`, {
        method: 'POST',
        headers: adminHeaders(),
        body: JSON.stringify(body)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to add player')
      }

      setPlayerName('')
      await loadTrackerData()
      showSuccess('Player added successfully!')

    } catch (error) {
      alert(error.message)
    }
  }

  // =========================
  // START EDIT PLAYER
  // =========================

  const startEditPlayer = (player, index) => {
    const record = selectedTeamRecords.find(
      item => item.player_name === player
    )

    if (!record) {
      alert('Player record not found')
      return
    }

    setEditingPlayer({
      id: record.id,
      oldName: player,
      index
    })

    setPlayerName(player)
  }

  // =========================
  // UPDATE PLAYER
  // =========================

  const updatePlayer = async () => {
    if (!playerName.trim()) {
      alert('Enter player name')
      return
    }

    try {
      const endpoint = activeTab === 'retained'
        ? '/retained'
        : '/released'

      const record = currentRecords.find(
        item => item.id === editingPlayer.id
      )

      if (!record) {
        throw new Error('Player record not found')
      }

      const body = {
        team,
        player_name: playerName.trim(),
        is_overseas: Boolean(record.is_overseas),
        sort_order: record.sort_order
      }

      if (activeTab === 'retained') {
        body.is_traded = Boolean(record.is_traded)
      }

      const response = await fetch(
        `${API}${endpoint}/${editingPlayer.id}`,
        {
          method: 'PUT',
          headers: adminHeaders(),
          body: JSON.stringify(body)
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to update player')
      }

      setEditingPlayer(null)
      setPlayerName('')

      await loadTrackerData()
      showSuccess('Player updated successfully!')

    } catch (error) {
      alert(error.message)
    }
  }

  // =========================
  // DELETE PLAYER
  // =========================

  const deletePlayer = async (index) => {
    if (!window.confirm('Delete this player?')) return

    const player = selectedTeamPlayers[index]

    const record = selectedTeamRecords.find(
      item => item.player_name === player
    )

    if (!record) {
      alert('Player record not found')
      return
    }

    try {
      const endpoint = activeTab === 'retained'
        ? '/retained'
        : '/released'

      const response = await fetch(
        `${API}${endpoint}/${record.id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${getAdminToken()}`
          }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to delete player')
      }

      await loadTrackerData()
      showSuccess('Player deleted successfully!')

    } catch (error) {
      alert(error.message)
    }
  }

  // =========================
  // ADD / UPDATE TRADE
  // =========================

  const addTrade = async () => {
    if (!tradePlayer.trim()) {
      alert('Enter player name')
      return
    }

    if (fromTeam === toTeam) {
      alert('Select different teams')
      return
    }

    if (!tradeDate) {
      alert('Select trade date')
      return
    }

    const body = {
      player_name: tradePlayer.trim(),
      from_team: fromTeam,
      to_team: toTeam,
      trade_date: tradeDate
    }

    try {
      const url = editingTrade !== null
        ? `${API}/trades/${editingTrade}`
        : `${API}/trades`

      const response = await fetch(url, {
        method: editingTrade !== null ? 'PUT' : 'POST',
        headers: adminHeaders(),
        body: JSON.stringify(body)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to save trade')
      }

      const wasEditing = editingTrade !== null

      setEditingTrade(null)
      setTradePlayer('')
      setTradeDate('')

      await loadTrackerData()

      showSuccess(
        wasEditing
          ? 'Trade updated successfully!'
          : 'Trade added successfully!'
      )

    } catch (error) {
      alert(error.message)
    }
  }

  // =========================
  // EDIT TRADE
  // =========================

  const editTrade = (trade) => {
    setEditingTrade(trade.id)
    setTradePlayer(trade.player)
    setFromTeam(trade.from)
    setToTeam(trade.to)
    setTradeDate(trade.date)
  }

  // =========================
  // DELETE TRADE
  // =========================

  const deleteTrade = async (id) => {
    if (!window.confirm('Delete this trade?')) return

    try {
      const response = await fetch(`${API}/trades/${id}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${getAdminToken()}`
        }
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to delete trade')
      }

      await loadTrackerData()
      showSuccess('Trade deleted successfully!')

    } catch (error) {
      alert(error.message)
    }
  }

  // =========================
  // EDIT TEAM PURSE
  // =========================

  const openPurseEdit = (item) => {
    setEditingPurse(item.team)
    setPurseForm({ ...item })
  }

  // =========================
  // SAVE TEAM PURSE
  // =========================

  const savePurse = async () => {
    try {
      const body = {
        spent: Number(purseForm.spent),
        remaining: Number(purseForm.remaining),
        retained: Number(purseForm.retained),
        overseas: Number(purseForm.overseas),
        slots: Number(purseForm.slots),
        overseas_slots: Number(purseForm.overseasSlots)
      }

      const response = await fetch(
        `${API}/purse/${editingPurse}`,
        {
          method: 'PUT',
          headers: adminHeaders(),
          body: JSON.stringify(body)
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to update purse')
      }

      setEditingPurse(null)
      await loadTrackerData()

      showSuccess('Team purse updated successfully!')

    } catch (error) {
      alert(error.message)
    }
  }

  // =========================
  // SAVE SEASON SETTINGS
  // =========================

  const saveSeasonSettings = async () => {
    if (!season.date || !season.time || !season.venue.trim()) {
      alert('Please fill all season settings')
      return
    }

    try {
      const response = await fetch(`${API}/season-settings`, {
        method: 'PUT',
        headers: adminHeaders(),
        body: JSON.stringify({
          season_start_date: season.date,
          season_start_time: `${season.time}:00`,
          season_venue: season.venue.trim()
        })
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to save season settings')
      }

      showSuccess('Season settings saved successfully!')
      await loadTrackerData()

    } catch (error) {
      alert(error.message)
    }
  }

  // =========================
  // AUCTION RESULTS
  // =========================

  const handleAuctionFormChange = (field, value) => {
    setAuctionForm(previous => ({
      ...previous,
      [field]: value
    }))
  }

  // ADD / UPDATE AUCTION RESULT

  const saveAuctionResult = async () => {
    if (!auctionForm.player_name.trim()) {
      alert('Enter player name')
      return
    }

    if (auctionForm.status === 'Sold' && !auctionForm.team) {
      alert('Select sold team')
      return
    }

    if (
      auctionForm.price === '' ||
      Number(auctionForm.price) < 0
    ) {
      alert('Enter a valid player price')
      return
    }

    const body = {
      player_name: auctionForm.player_name.trim(),
      team: auctionForm.status === 'Sold'
        ? auctionForm.team
        : null,
      price: Number(auctionForm.price),
      status: auctionForm.status,
      sort_order: Number(auctionForm.sort_order) || 0
    }

    try {
      const wasEditing = editingAuctionResult !== null

      const url = wasEditing
        ? `${API}/auction-results/${editingAuctionResult}`
        : `${API}/auction-results`

      const response = await fetch(url, {
        method: wasEditing ? 'PUT' : 'POST',
        headers: adminHeaders(),
        body: JSON.stringify(body)
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to save auction result')
      }

      setAuctionForm(emptyAuctionForm)
      setEditingAuctionResult(null)

      await loadTrackerData()

      showSuccess(
        wasEditing
          ? 'Auction result updated successfully!'
          : 'Auction result added successfully!'
      )

    } catch (error) {
      alert(error.message)
    }
  }

  // EDIT AUCTION RESULT

  const editAuctionResult = (item) => {
    setEditingAuctionResult(item.id)

    setAuctionForm({
      player_name: item.player_name,
      team: item.team || 'CSK',
      price: item.price,
      status: item.status,
      sort_order: item.sort_order
    })

    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    })
  }

  // DELETE AUCTION RESULT

  const deleteAuctionResult = async (id) => {
    if (!window.confirm('Delete this auction result?')) return

    try {
      const response = await fetch(
        `${API}/auction-results/${id}`,
        {
          method: 'DELETE',
          headers: {
            Authorization: `Bearer ${getAdminToken()}`
          }
        }
      )

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.detail || 'Unable to delete auction result')
      }

      if (editingAuctionResult === id) {
        setEditingAuctionResult(null)
        setAuctionForm(emptyAuctionForm)
      }

      await loadTrackerData()
      showSuccess('Auction result deleted successfully!')

    } catch (error) {
      alert(error.message)
    }
  }

  // CANCEL AUCTION EDIT

  const cancelAuctionEdit = () => {
    setEditingAuctionResult(null)
    setAuctionForm(emptyAuctionForm)
  }

  // =========================
  // TABS
  // =========================

  const tabs = [
    { id: 'retained', label: 'Retained Players', icon: faBaseballBatBall },
    { id: 'trades', label: 'Player Trades', icon: faRightLeft },
    { id: 'released', label: 'Released Players', icon: faUpload },
    { id: 'auction', label: 'Auction Management', icon: faGavel },
    { id: 'purse', label: 'Team Purse', icon: faWallet },
    { id: 'squad', label: 'Squad Tracker', icon: faTrophy }
  ]

  // =========================
  // LOADING
  // =========================

  if (loading) {
    return (
      <div className="auction-page">
        <h2>Loading IPL 2027 data...</h2>
      </div>
    )
  }

  return (
    <div className="auction-page">

      {apiError && (
        <div className="auction-empty">
          Backend Error: {apiError}
          <button onClick={loadTrackerData} type="button">
            Retry
          </button>
        </div>
      )}

      {successMessage && (
        <div className="auction-success-message">
          {successMessage}
        </div>
      )}

      {/* HEADER */}

      <div className="auction-header">
        <div>
          <p className="auction-tag">ADMIN CONTROL PANEL</p>
          <h1>Auction <span>Management</span></h1>
          <p>Manage IPL 2027 auction, players, teams and budgets.</p>
        </div>

        <div className="auction-header-icon">
          <FontAwesomeIcon icon={faGavel} />
        </div>
      </div>

      {/* STATISTICS */}

      <div className="auction-stats">

        <div className="auction-stat-card">
          <span><FontAwesomeIcon icon={faBaseballBatBall} /></span>
          <h2>
            {retained.reduce(
              (total, item) => total + item.players.length, 0
            )}
          </h2>
          <p>Retained Players</p>
        </div>

        <div className="auction-stat-card">
          <span><FontAwesomeIcon icon={faUpload} /></span>
          <h2>
            {released.reduce(
              (total, item) => total + item.players.length, 0
            )}
          </h2>
          <p>Released Players</p>
        </div>

        <div className="auction-stat-card">
          <span><FontAwesomeIcon icon={faRightLeft} /></span>
          <h2>{trades.length}</h2>
          <p>Player Trades</p>
        </div>

        <div className="auction-stat-card">
          <span><FontAwesomeIcon icon={faTrophy} /></span>
          <h2>{teams.length}</h2>
          <p>IPL Teams</p>
        </div>

      </div>

      {/* TABS */}

      <div className="auction-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={activeTab === tab.id ? 'active' : ''}
            onClick={() => {
              setActiveTab(tab.id)
              setSearch('')
              setEditingPlayer(null)
              setPlayerName('')
            }}
            type="button"
          >
            <span><FontAwesomeIcon icon={tab.icon} /></span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* RETAINED / RELEASED */}

      {(activeTab === 'retained' || activeTab === 'released') && (
        <section className="auction-section">

          <div className="auction-section-heading">
            <div>
              <h2>
                {activeTab === 'retained' ? (
                  <><FontAwesomeIcon icon={faBaseballBatBall} /> Retained Players</>
                ) : (
                  <><FontAwesomeIcon icon={faUpload} /> Released Players</>
                )}
              </h2>
              <p>Manage team-wise player records.</p>
            </div>
          </div>

          <div className="auction-controls">

            <select
              value={team}
              onChange={e => {
                setTeam(e.target.value)
                setEditingPlayer(null)
                setPlayerName('')
              }}
            >
              {teams.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Search player..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />

          </div>

          <div className="auction-form">

            <input
              type="text"
              placeholder="Enter player name"
              value={playerName}
              onChange={e => setPlayerName(e.target.value)}
            />

            {editingPlayer === null ? (
              <button onClick={addPlayer} type="button">
                + Add Player
              </button>
            ) : (
              <>
                <button onClick={updatePlayer} type="button">
                  Update Player
                </button>

                <button
                  className="cancel-btn"
                  onClick={() => {
                    setEditingPlayer(null)
                    setPlayerName('')
                  }}
                  type="button"
                >
                  Cancel
                </button>
              </>
            )}

          </div>

          <div className="auction-player-list">

            <div className="auction-list-heading">
              <h3>{team} Players</h3>
              <span>{filteredPlayers.length} Players</span>
            </div>

            {filteredPlayers.length === 0 ? (
              <p className="auction-empty">No players found.</p>
            ) : (
              filteredPlayers.map(item => (
                <div
                  className="auction-player-row"
                  key={item.record?.id ?? item.index}
                >

                  <div>
                    <span className="player-number">
                      {item.index + 1}
                    </span>
                    <span>{item.player}</span>
                  </div>

                  <div className="auction-row-actions">

                    <button
                      onClick={() =>
                        startEditPlayer(item.player, item.index)
                      }
                      title="Edit"
                      type="button"
                    >
                      <FontAwesomeIcon icon={faPen} />
                    </button>

                    <button
                      onClick={() => deletePlayer(item.index)}
                      title="Delete"
                      type="button"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </button>

                  </div>

                </div>
              ))
            )}

          </div>

        </section>
      )}

      {/* TRADES */}

      {activeTab === 'trades' && (
        <section className="auction-section">

          <div className="auction-section-heading">
            <div>
              <h2><FontAwesomeIcon icon={faRightLeft} /> Player Trades</h2>
              <p>Add and manage player transfers between teams.</p>
            </div>
          </div>

          <div className="auction-trade-form">

            <input
              type="text"
              placeholder="Player name"
              value={tradePlayer}
              onChange={e => setTradePlayer(e.target.value)}
            />

            <select
              value={fromTeam}
              onChange={e => setFromTeam(e.target.value)}
            >
              {teams.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <select
              value={toTeam}
              onChange={e => setToTeam(e.target.value)}
            >
              {teams.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>

            <input
              type="date"
              value={tradeDate}
              onChange={e => setTradeDate(e.target.value)}
            />

            <button onClick={addTrade} type="button">
              {editingTrade !== null ? 'Update Trade' : '+ Add Trade'}
            </button>

          </div>

          {trades.length === 0 ? (
            <p className="auction-empty">No trades found.</p>
          ) : (
            <div className="auction-trade-list">

              {trades.map(trade => (
                <div className="auction-trade-card" key={trade.id}>

                  <div>
                    <h3>{trade.player}</h3>
                    <p>
                      {trade.from} <span>→</span> {trade.to}
                    </p>
                    <small>{trade.date}</small>
                  </div>

                  <div className="auction-row-actions">

                    <button
                      onClick={() => editTrade(trade)}
                      type="button"
                      title="Edit trade"
                    >
                      <FontAwesomeIcon icon={faPen} />
                    </button>

                    <button
                      onClick={() => deleteTrade(trade.id)}
                      type="button"
                      title="Delete trade"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </button>

                  </div>

                </div>
              ))}

            </div>
          )}

        </section>
      )}

      {/* TEAM PURSE */}

      {activeTab === 'purse' && (
        <section className="auction-section">

          <div className="auction-section-heading">
            <div>
              <h2><FontAwesomeIcon icon={faWallet} /> Team Purse Management</h2>
              <p>Manage each team's auction budget and squad slots.</p>
            </div>
          </div>

          <div className="auction-purse-grid">

            {purse.map(item => (
              <div className="auction-purse-card" key={item.team}>

                <div className="auction-purse-header">
                  <h3>{item.team}</h3>
                  <span>{item.team}</span>
                </div>

                {editingPurse === item.team ? (
                  <div className="auction-purse-edit">

                    <label>
                      Amount Spent
                      <input
                        type="number"
                        value={purseForm.spent ?? ''}
                        onChange={e =>
                          setPurseForm({
                            ...purseForm,
                            spent: e.target.value
                          })
                        }
                      />
                    </label>

                    <label>
                      Remaining Purse
                      <input
                        type="number"
                        value={purseForm.remaining ?? ''}
                        onChange={e =>
                          setPurseForm({
                            ...purseForm,
                            remaining: e.target.value
                          })
                        }
                      />
                    </label>

                    <label>
                      Retained Players
                      <input
                        type="number"
                        value={purseForm.retained ?? ''}
                        onChange={e =>
                          setPurseForm({
                            ...purseForm,
                            retained: e.target.value
                          })
                        }
                      />
                    </label>

                    <label>
                      Overseas Players
                      <input
                        type="number"
                        value={purseForm.overseas ?? ''}
                        onChange={e =>
                          setPurseForm({
                            ...purseForm,
                            overseas: e.target.value
                          })
                        }
                      />
                    </label>

                    <label>
                      Available Slots
                      <input
                        type="number"
                        value={purseForm.slots ?? ''}
                        onChange={e =>
                          setPurseForm({
                            ...purseForm,
                            slots: e.target.value
                          })
                        }
                      />
                    </label>

                    <label>
                      Overseas Slots
                      <input
                        type="number"
                        value={purseForm.overseasSlots ?? ''}
                        onChange={e =>
                          setPurseForm({
                            ...purseForm,
                            overseasSlots: e.target.value
                          })
                        }
                      />
                    </label>

                    <div className="auction-row-actions">
                      <button onClick={savePurse} type="button">
                        <FontAwesomeIcon icon={faFloppyDisk} /> Save
                      </button>

                      <button
                        onClick={() => setEditingPurse(null)}
                        type="button"
                      >
                        Cancel
                      </button>
                    </div>

                  </div>
                ) : (
                  <>
                    <div className="auction-purse-details">

                      <div>
                        <span>Spent</span>
                        <strong>₹{Number(item.spent).toFixed(2)} Cr</strong>
                      </div>

                      <div>
                        <span>Remaining</span>
                        <strong>₹{Number(item.remaining).toFixed(2)} Cr</strong>
                      </div>

                      <div>
                        <span>Retained</span>
                        <strong>{item.retained}</strong>
                      </div>

                      <div>
                        <span>Overseas</span>
                        <strong>{item.overseas}</strong>
                      </div>

                      <div>
                        <span>Available Slots</span>
                        <strong>{item.slots}</strong>
                      </div>

                      <div>
                        <span>Overseas Slots</span>
                        <strong>{item.overseasSlots}</strong>
                      </div>

                    </div>

                    <button
                      className="auction-edit-btn"
                      onClick={() => openPurseEdit(item)}
                      type="button"
                    >
                      <FontAwesomeIcon icon={faPen} /> Edit Purse
                    </button>
                  </>
                )}

              </div>
            ))}

          </div>

        </section>
      )}

      {/* AUCTION MANAGEMENT */}

      {activeTab === 'auction' && (
        <section className="auction-section">

          <div className="auction-section-heading">
            <div>
              <h2><FontAwesomeIcon icon={faGavel} /> Auction Results Management</h2>
              <p>Add, update and delete auction results.</p>
            </div>
          </div>

          <div className="auction-result-form">

            <h3>
              {editingAuctionResult !== null
                ? 'Update Auction Result'
                : 'Add Auction Result'}
            </h3>

            <div className="auction-form-grid">

              <label>
                Player Name
                <input
                  type="text"
                  placeholder="Enter player name"
                  value={auctionForm.player_name}
                  onChange={e =>
                    handleAuctionFormChange(
                      'player_name',
                      e.target.value
                    )
                  }
                />
              </label>

              <label>
                Team
                <select
                  value={auctionForm.team}
                  onChange={e =>
                    handleAuctionFormChange('team', e.target.value)
                  }
                  disabled={auctionForm.status !== 'Sold'}
                >
                  {teams.map(item => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </label>

              <label>
                Price (₹ Cr)
                <input
                  type="number"
                  min="0"
                  step="0.05"
                  placeholder="Enter price"
                  value={auctionForm.price}
                  onChange={e =>
                    handleAuctionFormChange('price', e.target.value)
                  }
                />
              </label>

              <label>
                Auction Status
                <select
                  value={auctionForm.status}
                  onChange={e =>
                    handleAuctionFormChange('status', e.target.value)
                  }
                >
                  <option value="Sold">Sold</option>
                  <option value="Unsold">Unsold</option>
                  <option value="Retained">Retained</option>
                </select>
              </label>

              <label>
                Sort Order
                <input
                  type="number"
                  value={auctionForm.sort_order}
                  onChange={e =>
                    handleAuctionFormChange(
                      'sort_order',
                      e.target.value
                    )
                  }
                />
              </label>

            </div>

            <div className="auction-form-actions">

              <button onClick={saveAuctionResult} type="button">
                {editingAuctionResult !== null
                  ? 'Update Result'
                  : '+ Add Result'}
              </button>

              {editingAuctionResult !== null && (
                <button
                  className="cancel-btn"
                  onClick={cancelAuctionEdit}
                  type="button"
                >
                  Cancel
                </button>
              )}

            </div>

          </div>

          <div className="auction-results-list">

            <div className="auction-list-heading">
              <h3>Auction Results</h3>
              <span>{auctionResults.length} Records</span>
            </div>

            {auctionResults.length === 0 ? (
              <p className="auction-empty">
                No auction results available.
              </p>
            ) : (
              auctionResults.map(item => (
                <div
                  className="auction-result-row"
                  key={item.id}
                >

                  <div className="auction-result-info">
                    <h4>{item.player_name}</h4>

                    <p>
                      {item.team || 'No Team'}
                      {' • '}
                      ₹{Number(item.price).toFixed(2)} Cr
                    </p>

                    <span className={`auction-status ${String(item.status).toLowerCase()}`}>
                      {item.status}
                    </span>
                  </div>

                  <div className="auction-row-actions">

                    <button
                      onClick={() => editAuctionResult(item)}
                      title="Edit result"
                      type="button"
                    >
                      <FontAwesomeIcon icon={faPen} />
                    </button>

                    <button
                      onClick={() => deleteAuctionResult(item.id)}
                      title="Delete result"
                      type="button"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </button>

                  </div>

                </div>
              ))
            )}

          </div>

        </section>
      )}

      {/* SQUAD TRACKER */}

      {activeTab === 'squad' && (
        <section className="auction-section">

          <div className="auction-section-heading">
            <div>
              <h2><FontAwesomeIcon icon={faTrophy} /> IPL 2027 Squad Tracker</h2>
              <p>View retained, released and traded players team-wise.</p>
            </div>
          </div>

          <div className="auction-controls">
            <select
              value={team}
              onChange={e => setTeam(e.target.value)}
            >
              {teams.map(item => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="auction-squad-grid">

            <div className="auction-squad-card">
              <h3><FontAwesomeIcon icon={faBaseballBatBall} /> Retained Players</h3>

              {(
                retained.find(item => item.team === team)?.players || []
              ).length === 0 ? (
                <p className="auction-empty">No retained players.</p>
              ) : (
                (retained.find(item => item.team === team)?.players || [])
                  .map((player, index) => (
                    <div className="auction-squad-player" key={`${player}-${index}`}>
                      <span>{index + 1}. {player}</span>
                    </div>
                  ))
              )}
            </div>

            <div className="auction-squad-card">
              <h3><FontAwesomeIcon icon={faUpload} /> Released Players</h3>

              {(
                released.find(item => item.team === team)?.players || []
              ).length === 0 ? (
                <p className="auction-empty">No released players.</p>
              ) : (
                (released.find(item => item.team === team)?.players || [])
                  .map((player, index) => (
                    <div className="auction-squad-player" key={`${player}-${index}`}>
                      <span>{index + 1}. {player}</span>
                    </div>
                  ))
              )}
            </div>

            <div className="auction-squad-card">
              <h3><FontAwesomeIcon icon={faRightLeft} /> Trades</h3>

              {trades.filter(
                item => item.from === team || item.to === team
              ).length === 0 ? (
                <p className="auction-empty">No trades found.</p>
              ) : (
                trades
                  .filter(item => item.from === team || item.to === team)
                  .map(item => (
                    <div className="auction-squad-player" key={item.id}>
                      <span>{item.player}</span>
                      <small>{item.from} → {item.to}</small>
                    </div>
                  ))
              )}
            </div>

          </div>

        </section>
      )}

      {/* SEASON SETTINGS */}

      <section className="auction-section">

        <div className="auction-section-heading">
          <div>
            <h2>
              <FontAwesomeIcon icon={faCalendarDays} />
              {' '}IPL 2027 Season Settings
            </h2>
            <p>Update the season start date, time and venue.</p>
          </div>
        </div>

        <div className="auction-season-form">

          <label>
            Season Start Date

            <div className="season-input-wrapper">
              <input
                type="date"
                value={season.date}
                onChange={e =>
                  setSeason({
                    ...season,
                    date: e.target.value
                  })
                }
              />

              <FontAwesomeIcon
                icon={faCalendarDays}
                className="season-input-icon"
              />
            </div>
          </label>

          <label>
            Season Start Time

            <div className="season-input-wrapper">
              <input
                type="time"
                value={season.time}
                onChange={e =>
                  setSeason({
                    ...season,
                    time: e.target.value
                  })
                }
              />

              <FontAwesomeIcon
                icon={faClock}
                className="season-input-icon"
              />
            </div>
          </label>

          <label>
            Venue

            <input
              type="text"
              value={season.venue}
              onChange={e =>
                setSeason({
                  ...season,
                  venue: e.target.value
                })
              }
              placeholder="Enter venue"
            />
          </label>

          <button onClick={saveSeasonSettings} type="button">
            <FontAwesomeIcon icon={faFloppyDisk} />
            {' '}Save Season Settings
          </button>

        </div>

      </section>

      {/* REFRESH */}

      <div className="auction-refresh">
        <button onClick={loadTrackerData} type="button">
          <FontAwesomeIcon icon={faRotate} /> Refresh IPL 2027 Data
        </button>
      </div>

    </div>
  )
}

export default IPL2027