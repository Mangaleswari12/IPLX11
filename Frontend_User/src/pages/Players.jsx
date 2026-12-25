import { useState } from 'react'
import { Link } from 'react-router-dom'
import { usePlayers } from '../context/PlayerContext'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons'

function Players() {
  const { players } = usePlayers()

  const [search, setSearch] = useState('')
  const [country, setCountry] = useState('All Countries')
  const [role, setRole] = useState('All Roles')
  const [team, setTeam] = useState('All Teams')
  const [sortBy, setSortBy] = useState('default')

  const countries = [...new Set(players.map((p) => p.country).filter(Boolean))].sort()
  const roles = [...new Set(players.map((p) => p.role).filter(Boolean))].sort()
  const teams = [...new Set(players.map((p) => p.team).filter(Boolean))].sort()

  const filteredPlayers = players.filter((player) => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      player.name?.toLowerCase().includes(searchText) ||
      player.country?.toLowerCase().includes(searchText) ||
      player.team?.toLowerCase().includes(searchText) ||
      player.role?.toLowerCase().includes(searchText)

    const matchesCountry =
      country === 'All Countries' || player.country === country

    const matchesRole =
      role === 'All Roles' || player.role === role

    const matchesTeam =
      team === 'All Teams' || player.team === team

    return matchesSearch && matchesCountry && matchesRole && matchesTeam
  })

  const sortedPlayers = [...filteredPlayers].sort((a, b) => {
    const aRuns = a.stats?.ipl?.batting?.runs || 0
    const bRuns = b.stats?.ipl?.batting?.runs || 0

    const aAverage = a.stats?.ipl?.batting?.average || 0
    const bAverage = b.stats?.ipl?.batting?.average || 0

    const aStrikeRate = a.stats?.ipl?.batting?.strikeRate || 0
    const bStrikeRate = b.stats?.ipl?.batting?.strikeRate || 0

    switch (sortBy) {
      case 'name-asc':
        return (a.name || '').localeCompare(b.name || '')

      case 'name-desc':
        return (b.name || '').localeCompare(a.name || '')

      case 'runs':
        return bRuns - aRuns

      case 'average':
        return bAverage - aAverage

      case 'strikeRate':
        return bStrikeRate - aStrikeRate

      default:
        return 0
    }
  })

  const resetFilters = () => {
    setSearch('')
    setCountry('All Countries')
    setRole('All Roles')
    setTeam('All Teams')
    setSortBy('default')
  }

  const hasActiveFilters =
    search !== '' ||
    country !== 'All Countries' ||
    role !== 'All Roles' ||
    team !== 'All Teams' ||
    sortBy !== 'default'

  return (
    <div className="players-page">

      {/* PAGE HEADING */}
      <div className="players-heading">
        <p>IPLX11 PLAYER CENTRE</p>
        <h1>IPL PLAYERS</h1>
        <span>Explore player profiles, teams and career performances.</span>
      </div>

      {/* PLAYER FILTERS */}
      <div className="player-filters">

        {/* SEARCH INPUT */}
        <div className="players-search">
          <FontAwesomeIcon icon={faMagnifyingGlass} />

          <input
            type="text"
            placeholder="Search players, countries, teams or roles..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search players"
          />
        </div>

        {/* COUNTRY FILTER */}
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
        >
          <option value="All Countries">All Countries</option>

          {countries.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        {/* ROLE FILTER */}
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
        >
          <option value="All Roles">All Roles</option>

          {roles.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        {/* TEAM FILTER */}
        <select
          value={team}
          onChange={(e) => setTeam(e.target.value)}
        >
          <option value="All Teams">All Teams</option>

          {teams.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        {/* SORT FILTER */}
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="default">Sort By</option>
          <option value="name-asc">Name: A to Z</option>
          <option value="name-desc">Name: Z to A</option>
          <option value="runs">Highest IPL Runs</option>
          <option value="average">Highest IPL Average</option>
          <option value="strikeRate">Highest Strike Rate</option>
        </select>

        {/* RESET FILTERS */}
        {hasActiveFilters && (
          <button
            type="button"
            className="reset-filters-btn"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        )}

      </div>

      {/* RESULTS HEADING */}
      <div className="players-results-heading">
        <h2>Explore Players</h2>
        <span>{sortedPlayers.length} players found</span>
      </div>

      {/* PLAYERS GRID */}
      <div className="players-grid">

        {sortedPlayers.length > 0 ? (

          sortedPlayers.map((player) => {
            const iplBatting = player.stats?.ipl?.batting

            return (
              <Link
                to={`/players/${player.id}`}
                className="player-card"
                key={player.id}
              >

                {/* PLAYER IMAGE */}
                <div className="player-image">
                  <img
                    src={player.image}
                    alt={player.name}
                    loading="lazy"
                  />
                </div>

                {/* PLAYER INFORMATION */}
                <div className="player-info">

                  <h2>{player.name}</h2>

                  <p>{player.country}</p>

                  <span>{player.role}</span>

                  {/* PLAYER DETAILS */}
                  <div className="player-details">
                    <span>Jersey: {player.jersey ?? '-'}</span>
                    <span>{player.team || '-'}</span>
                  </div>

                  {/* IPL STATS */}
                  <div className="player-ipl-stats">

                    <div>
                      <span>IPL Runs</span>
                      <strong>
                        {iplBatting?.runs?.toLocaleString('en-IN') ?? '-'}
                      </strong>
                    </div>

                    <div>
                      <span>IPL Average</span>
                      <strong>
                        {iplBatting?.average ?? '-'}
                      </strong>
                    </div>

                    <div>
                      <span>IPL Strike Rate</span>
                      <strong>
                        {iplBatting?.strikeRate ?? '-'}
                      </strong>
                    </div>

                  </div>

                  {/* VIEW PROFILE */}
                  <div className="player-view-profile">
                    View Full Profile →
                  </div>

                </div>

              </Link>
            )
          })

        ) : (

          /* NO PLAYERS FOUND */
          <div className="no-players">
            <h2>No Players Found!</h2>
            <p>Try changing your search or filters.</p>

            <button
              type="button"
              className="reset-filters-btn"
              onClick={resetFilters}
            >
              Clear All Filters
            </button>
          </div>

        )}

      </div>

    </div>
  )
}

export default Players