import { useState, useEffect, useCallback } from 'react'
import { usePlayers } from '../context/PlayerContext'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faTrophy,
  faFloppyDisk,
  faDownload,
  faHandshake,
  faClipboardList,
  faTrash
} from '@fortawesome/free-solid-svg-icons'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/comparison-history/`

const getHeaders = () => {
  const token = sessionStorage.getItem('iplx11-admin-token')

  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

const getErrorMessage = async (response) => {
  try {
    const data = await response.json()
    return data.detail || data.message || 'Something went wrong'
  } catch {
    return 'Something went wrong'
  }
}

const normalizeHistory = (record) => ({
  id: record.id,
  player1: record.player1_name,
  player2: record.player2_name,
  format: (record.format || 'odi').toUpperCase(),
  category: (record.category || 'batting').toUpperCase(),
  date: record.compared_at
    ? new Date(record.compared_at).toLocaleString()
    : ''
})

function Compare() {
  const { players } = usePlayers()

  const [player1, setPlayer1] = useState('1')
  const [player2, setPlayer2] = useState('2')
  const [format, setFormat] = useState('odi')
  const [category, setCategory] = useState('batting')

  const [comparisonHistory, setComparisonHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState('')

  // FETCH COMPARISON HISTORY FROM DATABASE

  const fetchHistory = useCallback(async () => {
    try {
      setHistoryLoading(true)
      setHistoryError('')

      const response = await fetch(API_URL, {
        method: 'GET',
        headers: getHeaders()
      })

      if (!response.ok) {
        throw new Error(await getErrorMessage(response))
      }

      const data = await response.json()

      const records = Array.isArray(data)
        ? data
        : data.history || []

      setComparisonHistory(records.map(normalizeHistory))
    } catch (err) {
      setHistoryError(err.message)
      console.error('Comparison History Loading Error:', err)
    } finally {
      setHistoryLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  const firstPlayer = players.find(
    player => Number(player.id) === Number(player1)
  )

  const secondPlayer = players.find(
    player => Number(player.id) === Number(player2)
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
    stat => getWinner(stat) === 'first'
  ).length

  const secondWins = Object.keys(statLabels[category]).filter(
    stat => getWinner(stat) === 'second'
  ).length

  const tieCount = Object.keys(statLabels[category]).filter(
    stat => getWinner(stat) === 'tie'
  ).length

  // SAVE COMPARISON TO DATABASE

  const saveComparison = async () => {
    if (!firstPlayer || !secondPlayer || player1 === player2) {
      return
    }

    try {
      const payload = {
        player1_id: Number(firstPlayer.id),
        player2_id: Number(secondPlayer.id),
        player1_name: firstPlayer.name,
        player2_name: secondPlayer.name,
        format: format,
        category: category
      }

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      })

      if (!response.ok) {
        throw new Error(await getErrorMessage(response))
      }

      await response.json()

      await fetchHistory()

      alert('Comparison saved successfully!')
    } catch (err) {
      console.error('Comparison Save Error:', err)
      alert(err.message || 'Unable to save comparison.')
    }
  }

  // EXPORT COMPARISON REPORT

  const exportComparison = () => {
    if (!firstPlayer || !secondPlayer || player1 === player2) {
      return
    }

    const rows = Object.entries(statLabels[category]).map(
      ([stat, label]) => ({
        Statistic: label,
        [firstPlayer.name]: displayValue(firstStats[stat]),
        [secondPlayer.name]: displayValue(secondStats[stat]),
        Winner: getWinner(stat),
      })
    )

    const csv = [
      Object.keys(rows[0]).join(','),
      ...rows.map(row =>
        Object.values(row)
          .map(value => `"${String(value).replace(/"/g, '""')}"`)
          .join(',')
      ),
    ].join('\n')

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;',
    })

    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = 'IPLX11-Player-Comparison.csv'
    link.click()

    URL.revokeObjectURL(url)
  }

  // CLEAR ALL HISTORY FROM DATABASE

  const clearHistory = async () => {
    if (!window.confirm('Clear all comparison history?')) {
      return
    }

    try {
      const response = await fetch(API_URL, {
        method: 'DELETE',
        headers: getHeaders()
      })

      if (!response.ok) {
        throw new Error(await getErrorMessage(response))
      }

      setComparisonHistory([])

      alert('Comparison history cleared successfully!')
    } catch (err) {
      console.error('Clear History Error:', err)
      alert(err.message || 'Unable to clear history.')
    }
  }

  // DELETE INDIVIDUAL HISTORY FROM DATABASE

  const deleteHistory = async (id) => {
    try {
      const response = await fetch(`${API_URL}${id}`, {
        method: 'DELETE',
        headers: getHeaders()
      })

      if (!response.ok) {
        throw new Error(await getErrorMessage(response))
      }

      setComparisonHistory(currentHistory =>
        currentHistory.filter(record => record.id !== id)
      )
    } catch (err) {
      console.error('Delete History Error:', err)
      alert(err.message || 'Unable to delete history.')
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
        <p>ADMIN PANEL / PLAYER COMPARISON</p>
        <h1>PLAYER COMPARISON</h1>
        <span>Compare player performance and statistics.</span>
      </div>

      {/* PLAYER SELECTION */}

      <div className="compare-selectors">

        <div>
          <label>SELECT PLAYER 1</label>

          <select
            value={player1}
            onChange={e => setPlayer1(e.target.value)}
          >
            {players.map(player => (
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
            onChange={e => setPlayer2(e.target.value)}
          >
            {players.map(player => (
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
            onChange={e => setFormat(e.target.value)}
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
            onChange={e => setCategory(e.target.value)}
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

          {/* ADMIN ACTION BUTTONS */}

          <div className="admin-compare-actions">

            <button
              onClick={saveComparison}
              type="button"
            >
              <FontAwesomeIcon icon={faFloppyDisk} /> Save Comparison
            </button>

            <button
              onClick={exportComparison}
              type="button"
            >
              <FontAwesomeIcon icon={faDownload} /> Export Report
            </button>

          </div>

          {/* PLAYER CARDS */}

          <div className="compare-players">

            {[firstPlayer, secondPlayer].map(player => (

              <div className="compare-player-card" key={player.id}>

                <img src={player.image} alt={player.name} />

                {Number(player.id) === 1 && (
                  <p className="legend-tag">HELI7 LEGEND</p>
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

        </>

      )}

      {/* COMPARISON HISTORY */}

      <div className="comparison-history">

        <div className="history-heading">
          <div>
            <h2>
              <FontAwesomeIcon icon={faClipboardList} /> Comparison History
            </h2>
            <p>Previously saved player comparisons</p>
          </div>

          {comparisonHistory.length > 0 && (
            <button
              onClick={clearHistory}
              type="button"
            >
              Clear All
            </button>
          )}
        </div>

        {historyLoading ? (

          <p className="empty-history">
            Loading comparison history...
          </p>

        ) : historyError ? (

          <p className="empty-history">
            {historyError}
          </p>

        ) : comparisonHistory.length === 0 ? (

          <p className="empty-history">
            No comparison history available.
          </p>

        ) : (

          <div className="history-table">

            <div className="history-row history-header">
              <span>Player 1</span>
              <span>Player 2</span>
              <span>Format</span>
              <span>Category</span>
              <span>Date</span>
              <span>Action</span>
            </div>

            {comparisonHistory.map(record => (

              <div className="history-row" key={record.id}>

                <span>{record.player1}</span>
                <span>{record.player2}</span>
                <span>{record.format}</span>
                <span>{record.category}</span>
                <span>{record.date}</span>

                <button
                  onClick={() => deleteHistory(record.id)}
                  type="button"
                  title="Delete"
                >
                  <FontAwesomeIcon icon={faTrash} />
                </button>

              </div>

            ))}

          </div>

        )}

      </div>

    </div>
  )
}

export default Compare