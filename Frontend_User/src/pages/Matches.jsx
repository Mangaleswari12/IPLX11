import { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faCalendarDays,
   faLandmark,
  faMagnifyingGlass,
  faXmark,
  faBaseballBatBall,
  faCircleDot,
  faClock,
  faCheckCircle,
  faTrophy
} from '@fortawesome/free-solid-svg-icons'

const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/matches/`

function Matches() {
  const [matches, setMatches] = useState([])
  const [activeFilter, setActiveFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchMatches = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(API_URL)

        if (!response.ok) {
          throw new Error('Unable to fetch matches')
        }

        const data = await response.json()
        setMatches(data.matches || [])
      } catch (err) {
        console.error('Matches API Error:', err)
        setError('Unable to load matches. Please check the backend.')
      } finally {
        setLoading(false)
      }
    }

    fetchMatches()
  }, [])

  const liveCount = matches.filter(
    (match) => match.status === 'LIVE'
  ).length

  const upcomingCount = matches.filter(
    (match) => match.status === 'UPCOMING'
  ).length

  const completedCount = matches.filter(
    (match) => match.status === 'COMPLETED'
  ).length

  const filteredMatches = matches.filter((match) => {
    const matchesStatus =
      activeFilter === 'ALL' || match.status === activeFilter

    const matchesSearch =
      match.team1.toLowerCase().includes(search.toLowerCase()) ||
      match.team2.toLowerCase().includes(search.toLowerCase()) ||
      match.tournament.toLowerCase().includes(search.toLowerCase())

    return matchesStatus && matchesSearch
  })

  if (loading) {
    return (
      <div className="matches-page">
        <h2>
          <FontAwesomeIcon icon={faBaseballBatBall} spin />
          {' '}Loading Matches...
        </h2>
      </div>
    )
  }

  if (error) {
    return (
      <div className="matches-page">
        <h2>{error}</h2>
      </div>
    )
  }

  return (
    <div className="matches-page">

      {/* PAGE HEADER */}

      <div className="matches-heading">
        <p>CRICKET ACTION</p>
        <h1>MATCH CENTER</h1>
        <span>Follow every moment of the game.</span>
      </div>

      {/* MATCH STATISTICS */}

      <div className="match-stats">

        <div className="match-stat-card">
          <h2>{matches.length}</h2>
          <p>
            <FontAwesomeIcon icon={faBaseballBatBall} />
            {' '}Total Matches
          </p>
        </div>

        <div className="match-stat-card">
          <h2>{liveCount}</h2>
          <p>
            <FontAwesomeIcon icon={faCircleDot} />
            {' '}Live Matches
          </p>
        </div>

        <div className="match-stat-card">
          <h2>{upcomingCount}</h2>
          <p>
            <FontAwesomeIcon icon={faClock} />
            {' '}Upcoming Matches
          </p>
        </div>

        <div className="match-stat-card">
          <h2>{completedCount}</h2>
          <p>
            <FontAwesomeIcon icon={faCheckCircle} />
            {' '}Completed Matches
          </p>
        </div>

      </div>

      {/* SEARCH */}

      <div className="matches-controls">

        <div className="matches-search">
          <FontAwesomeIcon icon={faMagnifyingGlass} />

          <input
            type="text"
            placeholder="Search team or tournament..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {search && (
          <button onClick={() => setSearch('')}>
            <FontAwesomeIcon icon={faXmark} />
            {' '}Clear
          </button>
        )}

      </div>

      {/* MATCH FILTERS */}

      <div className="match-filters">
        {['ALL', 'LIVE', 'UPCOMING', 'COMPLETED'].map((filter) => (
          <button
            key={filter}
            className={activeFilter === filter ? 'active' : ''}
            onClick={() => setActiveFilter(filter)}
          >
            {filter}
          </button>
        ))}
      </div>

      {/* RESULTS HEADING */}

      <div className="match-results-heading">
        <h2>
          {activeFilter === 'ALL'
            ? 'ALL MATCHES'
            : `${activeFilter} MATCHES`}
        </h2>

        <span>{filteredMatches.length} Matches Found</span>
      </div>

      {/* MATCH CARDS */}

      <div className="matches-grid">

        {filteredMatches.length > 0 ? (

          filteredMatches.map((match) => (

            <div className="match-card" key={match.id}>

              {/* MATCH HEADER */}

              <div className="match-top">

                <span>{match.tournament}</span>

                <span className={`match-status ${match.status.toLowerCase()}`}>
                  {match.status === 'LIVE' && (
                    <FontAwesomeIcon icon={faCircleDot} />
                  )}

                  {match.status === 'UPCOMING' && (
                    <FontAwesomeIcon icon={faClock} />
                  )}

                  {match.status === 'COMPLETED' && (
                    <FontAwesomeIcon icon={faCheckCircle} />
                  )}

                  {' '}{match.status}
                </span>

              </div>

              {/* MATCH TEAMS */}

              <div className="match-teams">

                <div className="match-team">
                  <h2>{match.team1}</h2>

                  {match.score1 && <p>{match.score1}</p>}

                  {match.overs1 && <small>{match.overs1}</small>}
                </div>

                <span className="match-vs">VS</span>

                <div className="match-team">
                  <h2>{match.team2}</h2>

                  {match.score2 && <p>{match.score2}</p>}

                  {match.overs2 && <small>{match.overs2}</small>}
                </div>

              </div>

              {/* MATCH DETAILS */}

              <div className="match-bottom">

                {match.date && (
                  <p>
                    <FontAwesomeIcon icon={faCalendarDays} />
                    {' '}{match.date} · {match.time}
                  </p>
                )}

                <p>
                  <FontAwesomeIcon icon={faLandmark} />
                  {' '}{match.venue}
                </p>

                {match.result && (
                  <strong>
                    <FontAwesomeIcon icon={faTrophy} />
                    {' '}{match.result}
                  </strong>
                )}

              </div>

            </div>

          ))

        ) : (

          <div className="matches-empty">
            <h2>No Matches Found</h2>
            <p>Try another team name or filter.</p>
          </div>

        )}

      </div>

    </div>
  )
}

export default Matches