
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faLocationDot,
  faLandmark,
  faTrophy,
  faArrowRight,
  faRotate,
  faMagnifyingGlass,
} from '@fortawesome/free-solid-svg-icons'

export let teams = []

const TEAM_LOGOS = {
  CSK: 'https://documents.iplt20.com/ipl/CSK/logos/Logooutline/CSKoutline.png',
  MI: 'https://documents.iplt20.com/ipl/MI/Logos/Logooutline/MIoutline.png',
  RCB: 'https://documents.iplt20.com/ipl/RCB/Logos/Logooutline/RCBoutline.png',
  KKR: 'https://documents.iplt20.com/ipl/KKR/Logos/Logooutline/KKRoutline.png',
  SRH: 'https://documents.iplt20.com/ipl/SRH/Logos/Logooutline/SRHoutline.png',
  RR: 'https://documents.iplt20.com/ipl/RR/Logos/Logooutline/RRoutline.png',
  DC: 'https://documents.iplt20.com/ipl/DC/Logos/LogoOutline/DCoutline.png',
  PBKS: 'https://documents.iplt20.com/ipl/PBKS/Logos/Logooutline/PBKSoutline.png',
  GT: 'https://documents.iplt20.com/ipl/GT/Logos/Logooutline/GToutline.png',
  LSG: 'https://documents.iplt20.com/ipl/LSG/Logos/Logooutline/LSGoutline.png',
}

function Teams() {
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [cityFilter, setCityFilter] = useState('All')
  const [titleFilter, setTitleFilter] = useState('All')
  const [sortBy, setSortBy] = useState('default')

  const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

  useEffect(() => {
    const fetchTeams = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(`${API_URL}/teams/`)

        if (!response.ok) {
          throw new Error('Failed to fetch teams from backend.')
        }

        const data = await response.json()

        setTeams(
          (data.teams || []).map(team => ({
            ...team,
            short: team.short_name,
            logo: TEAM_LOGOS[team.short_name],
          }))
        )
      } catch (err) {
        console.error('Teams API Error:', err)
        setError('Unable to load teams. Please check backend connection.')
      } finally {
        setLoading(false)
      }
    }

    fetchTeams()
  }, [API_URL])

  const cities = [...new Set(teams.map(team => team.city))].sort()

  const filteredTeams = teams.filter(team => {
    const searchText = search.toLowerCase()

    const matchesSearch =
      team.name.toLowerCase().includes(searchText) ||
      team.short.toLowerCase().includes(searchText) ||
      team.city.toLowerCase().includes(searchText)

    const matchesCity =
      cityFilter === 'All' || team.city === cityFilter

    const matchesTitles =
      titleFilter === 'All' ||
      (titleFilter === 'Won Titles' && team.titles > 0) ||
      (titleFilter === 'No Titles' && team.titles === 0)

    return matchesSearch && matchesCity && matchesTitles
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

  const totalTitles = teams.reduce(
    (total, team) => total + team.titles,
    0
  )

  const resetFilters = () => {
    setSearch('')
    setCityFilter('All')
    setTitleFilter('All')
    setSortBy('default')
  }

  const hasActiveFilters =
    search !== '' ||
    cityFilter !== 'All' ||
    titleFilter !== 'All' ||
    sortBy !== 'default'

  return (
    <div className="teams-page">

      <div className="teams-heading">
        <p>INDIAN PREMIER LEAGUE</p>
        <h1>THE TEAMS</h1>
        <span>Explore the franchises of IPL cricket.</span>
      </div>

      {loading && (
        <div className="teams-empty">
          <h2>Loading Teams...</h2>
          <p>Please wait while we fetch team details.</p>
        </div>
      )}

      {!loading && error && (
        <div className="teams-empty">
          <h2>Unable to Load Teams!</h2>
          <p>{error}</p>

          <button
            type="button"
            className="teams-reset-btn"
            onClick={() => window.location.reload()}
          >
            <FontAwesomeIcon icon={faRotate} /> Retry
          </button>
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="teams-stats">

            <div className="teams-stat-card">
              <h2>{teams.length}</h2>
              <p>IPL TEAMS</p>
            </div>

            <div className="teams-stat-card">
              <h2>{totalTitles}</h2>
              <p>TOTAL TITLES</p>
            </div>

            <div className="teams-stat-card">
              <h2>
                {teams.filter(team => team.titles > 0).length}
              </h2>
              <p>CHAMPION TEAMS</p>
            </div>

          </div>

          <div className="teams-controls">

            <div className="teams-search">
              <FontAwesomeIcon icon={faMagnifyingGlass} />

              <input
                type="text"
                placeholder="Search team name, city or short name..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
            </div>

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
              value={titleFilter}
              onChange={e => setTitleFilter(e.target.value)}
            >
              <option value="All">All Teams</option>
              <option value="Won Titles">Won IPL Titles</option>
              <option value="No Titles">Yet to Win</option>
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

            {hasActiveFilters && (
              <button
                type="button"
                className="teams-reset-btn"
                onClick={resetFilters}
              >
                <FontAwesomeIcon icon={faRotate} /> Reset Filters
              </button>
            )}

          </div>

          <div className="teams-result-count">
            Showing {sortedTeams.length} of {teams.length} teams
          </div>

          <div className="teams-grid">

            {sortedTeams.length > 0 ? (
              sortedTeams.map(team => (
                <Link
                  to={`/teams/${team.id}`}
                  className="team-card"
                  key={team.id}
                >

                  <div className="team-logo">
                    {team.logo ? (
                      <img
                        src={team.logo}
                        alt={`${team.name} logo`}
                        onError={e => {
                          e.currentTarget.style.display = 'none'
                        }}
                      />
                    ) : (
                      <FontAwesomeIcon icon={faTrophy} />
                    )}
                  </div>

                  <div className="team-info">

                    <span className="team-short">
                      {team.short}
                    </span>

                    <h2>{team.name}</h2>

                    <p>
                      <FontAwesomeIcon icon={faLocationDot} /> {team.city}
                    </p>

                    <p>
                      <FontAwesomeIcon icon={faLandmark} /> {team.ground}
                    </p>

                    <div className="team-titles">
                      <FontAwesomeIcon icon={faTrophy} /> IPL Titles: {team.titles}
                    </div>

                    <div className="team-view-btn">
                      VIEW TEAM <FontAwesomeIcon icon={faArrowRight} />
                    </div>

                  </div>

                </Link>
              ))
            ) : (
              <div className="teams-empty">
                <h2>No Teams Found!</h2>
                <p>Try another team name or filter.</p>

                <button
                  type="button"
                  className="teams-reset-btn"
                  onClick={resetFilters}
                >
                  Clear All Filters
                </button>
              </div>
            )}

          </div>
        </>
      )}

    </div>
  )
}

export default Teams
