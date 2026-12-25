import { useState, useEffect, useCallback } from 'react'
import { usePlayers } from '../context/PlayerContext'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faTrophy,
  faHandshake,
  faChartBar,
  faSave,
  faTrash,
  faClock,
  faUser,
  faScaleBalanced
} from '@fortawesome/free-solid-svg-icons'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/comparison-history/`

function getUserToken() {
  const possibleKeys = [
    'heli7-user-token',
    'iplx11-user-token',
    'user-token',
    'access_token',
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

function Compare() {
  const { players } = usePlayers()

  const [player1, setPlayer1] = useState('1')
  const [player2, setPlayer2] = useState('2')
  const [format, setFormat] = useState('odi')
  const [category, setCategory] = useState('batting')

  const [history, setHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const token = getUserToken()

  const authHeaders = {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  }

  const firstPlayer = players.find(
    (player) => Number(player.id) === Number(player1)
  )

  const secondPlayer = players.find(
    (player) => Number(player.id) === Number(player2)
  )

  const getStats = (player) => {
    if (format === 'ipl') {
      return player?.stats?.ipl?.[category] || {}
    }

    return player?.stats?.international?.[format]?.[category] || {}
  }

  const firstStats = getStats(firstPlayer)
  const secondStats = getStats(secondPlayer)

  const statLabels = {
    batting: {
      matches: 'Matches',
      innings: 'Innings',
      notOuts: 'Not Outs',
      runs: 'Total Runs',
      highestScore: 'Highest Score',
      average: 'Batting Average',
      strikeRate: 'Strike Rate',
      hundreds: 'Centuries',
      fifties: 'Half Centuries',
      fours: 'Fours',
      sixes: 'Sixes',
    },

    bowling: {
      innings: 'Innings',
      wickets: 'Wickets',
      average: 'Bowling Average',
      economy: 'Economy Rate',
      strikeRate: 'Bowling Strike Rate',
      bestBowling: 'Best Bowling',
      fiveWickets: '5 Wicket Hauls',
    },

    fielding: {
      catches: 'Catches',
      stumpings: 'Stumpings',
      runOuts: 'Run Outs',
    },
  }

  const formatName = {
    test: 'TEST',
    odi: 'ODI',
    t20i: 'T20 INTERNATIONAL',
    ipl: 'IPL',
  }

  const displayValue = (value) => {
    if (value === null || value === undefined || value === '') {
      return 'N/A'
    }

    return value
  }

  const getWinner = (stat) => {
    const first = firstStats[stat]
    const second = secondStats[stat]

    if (
      first === null ||
      second === null ||
      first === undefined ||
      second === undefined ||
      first === '' ||
      second === '' ||
      ['matches', 'innings', 'notOuts', 'bestBowling', 'highestScore'].includes(stat)
    ) {
      return 'none'
    }

    const firstValue = Number.parseFloat(first)
    const secondValue = Number.parseFloat(second)

    if (
      Number.isNaN(firstValue) ||
      Number.isNaN(secondValue)
    ) {
      return 'none'
    }

    if (firstValue === secondValue) {
      return 'tie'
    }

    const lowerIsBetter =
      stat === 'economy' ||
      (stat === 'average' && category === 'bowling') ||
      (stat === 'strikeRate' && category === 'bowling')

    if (lowerIsBetter) {
      return firstValue < secondValue ? 'first' : 'second'
    }

    return firstValue > secondValue ? 'first' : 'second'
  }

  const firstWins = Object.keys(statLabels[category]).filter(
    (stat) => getWinner(stat) === 'first'
  ).length

  const secondWins = Object.keys(statLabels[category]).filter(
    (stat) => getWinner(stat) === 'second'
  ).length

  const tieCount = Object.keys(statLabels[category]).filter(
    (stat) => getWinner(stat) === 'tie'
  ).length

  // LOAD COMPARISON HISTORY

  const loadHistory = useCallback(async () => {
    if (!token) return

    setHistoryLoading(true)

    try {
      const response = await fetch(API_URL, {
        headers: authHeaders,
      })

      if (!response.ok) {
        throw new Error('Unable to load comparison history')
      }

      const data = await response.json()
      setHistory(Array.isArray(data) ? data : [])
    } catch (error) {
      console.error('History loading error:', error)
    } finally {
      setHistoryLoading(false)
    }
  }, [token])

  useEffect(() => {
    loadHistory()
  }, [loadHistory])

  // SAVE COMPARISON

  const saveComparison = async () => {
    if (!token) {
      setMessage('Please login to save comparison history.')
      return
    }

    if (!firstPlayer || !secondPlayer || player1 === player2) {
      setMessage('Please select two different players.')
      return
    }

    setSaving(true)
    setMessage('')

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          player1_id: Number(firstPlayer.id),
          player2_id: Number(secondPlayer.id),
          player1_name: firstPlayer.name,
          player2_name: secondPlayer.name,
          format,
          category,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to save comparison')
      }

      setMessage('Comparison saved successfully!')
      await loadHistory()
    } catch (error) {
      setMessage(error.message)
    } finally {
      setSaving(false)
    }
  }

  // DELETE ONE HISTORY

  const deleteHistory = async (id) => {
    if (!window.confirm('Delete this comparison history?')) return

    try {
      const response = await fetch(`${API_URL}${id}`, {
        method: 'DELETE',
        headers: authHeaders,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to delete history')
      }

      setHistory((previous) =>
        previous.filter((item) => item.id !== id)
      )

      setMessage('History deleted successfully.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  // CLEAR ALL HISTORY

  const clearHistory = async () => {
    if (!window.confirm('Are you sure you want to clear all comparison history?')) {
      return
    }

    try {
      const response = await fetch(API_URL, {
        method: 'DELETE',
        headers: authHeaders,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to clear history')
      }

      setHistory([])
      setMessage('All comparison history cleared.')
    } catch (error) {
      setMessage(error.message)
    }
  }

  if (players.length === 0) {
    return (
      <div className="compare-page">
        <h2>No players available</h2>
        <p>Add players in Manage Players to compare them.</p>
      </div>
    )
  }

  return (
    <div className="compare-page">

      <div className="compare-heading">
        <p>HEAD TO HEAD</p>
        <h1>PLAYER COMPARISON</h1>
        <span>Compare your favourite cricket legends.</span>
      </div>

      {/* PLAYER SELECTION */}

      <div className="compare-selectors">

        <div>
          <label>SELECT PLAYER 1</label>

          <select
            value={player1}
            onChange={(e) => setPlayer1(e.target.value)}
          >
            {players.map((player) => (
              <option key={player.id} value={player.id}>
                {player.name}
              </option>
            ))}
          </select>
        </div>

        <h2>VS</h2>

        <div>
          <label>SELECT PLAYER 2</label>

          <select
            value={player2}
            onChange={(e) => setPlayer2(e.target.value)}
          >
            {players.map((player) => (
              <option
                key={player.id}
                value={player.id}
                disabled={Number(player.id) === Number(player1)}
              >
                {player.name}
              </option>
            ))}
          </select>
        </div>

      </div>

      {/* FORMAT AND CATEGORY */}

      <div className="compare-filter-section">

        <div>
          <label>SELECT FORMAT</label>

          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
          >
            <option value="test">Test</option>
            <option value="odi">ODI</option>
            <option value="t20i">T20 International</option>
            <option value="ipl">IPL</option>
          </select>
        </div>

        <div>
          <label>SELECT CATEGORY</label>

          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="batting">Batting</option>
            <option value="bowling">Bowling</option>
            <option value="fielding">Fielding</option>
          </select>
        </div>

      </div>

      {player1 === player2 ? (

        <p className="compare-warning">
          Please select two different players.
        </p>

      ) : !firstPlayer || !secondPlayer ? (

        <p className="compare-warning">
          Selected player is not available.
        </p>

      ) : (

        <>

          {/* PLAYER CARDS */}

          <div className="compare-players">

            {[firstPlayer, secondPlayer].map((player) => (

              <div className="compare-player-card" key={player.id}>

                <img src={player.image} alt={player.name} />

                {Number(player.id) === 1 && (
                  <p className="legend-tag"></p>
                )}

                <h2>{player.name}</h2>
                <p>{player.country}</p>
                <span>{player.role}</span>
                <p>Jersey Number: {player.jersey}</p>
                <p>{player.team}</p>

              </div>

            ))}

          </div>

          {/* COMPARISON SCORE */}

          <div className="compare-score">

            <div>
              <h2>{firstWins}</h2>
              <p>{firstPlayer.name}</p>
              <span>Statistics Won</span>
            </div>

            <div className="compare-tie">
              <h2>{tieCount}</h2>
              <p>TIES</p>
            </div>

            <div>
              <h2>{secondWins}</h2>
              <p>{secondPlayer.name}</p>
              <span>Statistics Won</span>
            </div>

          </div>

          {/* STATISTICS TABLE */}

          <h2 className="comparison-title">
            {formatName[format]} {category.toUpperCase()} STATISTICS
          </h2>

          <div className="comparison-table">

            {Object.entries(statLabels[category]).map(
              ([stat, label]) => {

                const winner = getWinner(stat)

                return (
                  <div className="comparison-row" key={stat}>

                    <span className={
                      winner === 'first' ? 'stat-winner' :
                      winner === 'tie' ? 'stat-tie' : ''
                    }>
                      {displayValue(firstStats[stat])}
                      {winner === 'first' && (
                        <> <FontAwesomeIcon icon={faTrophy} /></>
                      )}
                    </span>

                    <strong>{label}</strong>

                    <span className={
                      winner === 'second' ? 'stat-winner' :
                      winner === 'tie' ? 'stat-tie' : ''
                    }>
                      {displayValue(secondStats[stat])}
                      {winner === 'second' && (
                        <> <FontAwesomeIcon icon={faTrophy} /></>
                      )}
                    </span>

                  </div>
                )
              }
            )}

          </div>

          <div className="winner-guide">
            <span>
              <FontAwesomeIcon icon={faTrophy} /> Highlighted value = Better statistic
            </span>

            <span>
              <FontAwesomeIcon icon={faHandshake} /> Tie = Equal statistic
            </span>
          </div>

          {/* SAVE COMPARISON */}

          <div className="comparison-save-section">
            <button
              type="button"
              onClick={saveComparison}
              disabled={saving}
            >
              <FontAwesomeIcon icon={faSave} />
              {' '}
              {saving ? 'Saving...' : 'Save Comparison'}
            </button>

            {message && <p>{message}</p>}
          </div>

        </>

      )}

      {/* COMPARISON HISTORY */}

      <section className="comparison-history-section">

        <div className="comparison-history-heading">
          <div>
            <p>YOUR PREVIOUS COMPARISONS</p>
            <h2>
              <FontAwesomeIcon icon={faClock} /> Comparison History
            </h2>
          </div>

          {history.length > 0 && (
            <button
              type="button"
              onClick={clearHistory}
            >
              <FontAwesomeIcon icon={faTrash} /> Clear All
            </button>
          )}
        </div>

        {!token ? (

          <p>
            <FontAwesomeIcon icon={faUser} /> Please login to view your comparison history.
          </p>

        ) : historyLoading ? (

          <p>Loading comparison history...</p>

        ) : history.length === 0 ? (

          <p>No comparison history available yet.</p>

        ) : (

          <div className="comparison-history-list">

            {history.map((item) => (

              <div
                className="comparison-history-card"
                key={item.id}
              >

                <div>
                  <h3>
                    {item.player1_name} <span>VS</span> {item.player2_name}
                  </h3>

                  <p>
                    {formatName[item.format] || item.format?.toUpperCase()}
                    {' · '}
                    {item.category?.toUpperCase()}
                  </p>

                  {item.compared_at && (
                    <small>
                      {new Date(item.compared_at).toLocaleString()}
                    </small>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => deleteHistory(item.id)}
                >
                  <FontAwesomeIcon icon={faTrash} /> Delete
                </button>

              </div>

            ))}

          </div>

        )}

      </section>

    </div>
  )
}

export default Compare