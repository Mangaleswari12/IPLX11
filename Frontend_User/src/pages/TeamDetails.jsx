
import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { usePlayers } from '../context/PlayerContext'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faLocationDot,
  faLandmark,
  faArrowLeft,
  faRotate,
  faMagnifyingGlass,
} from '@fortawesome/free-solid-svg-icons'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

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

function TeamDetails() {
  const { id } = useParams()
  const { players } = usePlayers()

  const [team, setTeam] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('All')

  // FETCH TEAM FROM BACKEND
  useEffect(() => {
    const fetchTeam = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await fetch(`${API_URL}/teams/${id}`)

        if (!response.ok) {
          throw new Error('Team not found')
        }

        const data = await response.json()
        const teamData = data.team

        setTeam({
          id: teamData.id,
          name: teamData.name,
          short: teamData.short_name,
          city: teamData.city,
          ground: teamData.ground,
          titles: teamData.titles ?? 0,
          logo: TEAM_LOGOS[teamData.short_name],
        })

      } catch (err) {
        console.error('Team Details API Error:', err)
        setError('Unable to retrieve team details. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchTeam()
  }, [id])

  // LOADING
  if (loading) {
    return (
      <div className="teams-page">
        <h2>Loading Team Details...</h2>
      </div>
    )
  }

  // ERROR
  if (error || !team) {
    return (
      <div className="teams-page">
        <h2>{error || 'Team not found!'}</h2>

        <Link to="/teams" className="back-btn">
          <FontAwesomeIcon icon={faArrowLeft} /> Back to Teams
        </Link>
      </div>
    )
  }

  // TEAM PLAYERS
  const teamPlayers = players.filter(player => {
    const playerTeam = player.team?.trim().toLowerCase()

    return (
      playerTeam === team.name.toLowerCase() ||
      playerTeam === team.short.toLowerCase()
    )
  })

  // ROLE FILTER
  const roles = [
    'All',
    ...new Set(teamPlayers.map(player => player.role).filter(Boolean))
  ]

  // SEARCH AND FILTER
  const filteredPlayers = teamPlayers.filter(player => {
    const matchesSearch =
      player.name?.toLowerCase().includes(search.toLowerCase())

    const matchesRole =
      roleFilter === 'All' || player.role === roleFilter

    return matchesSearch && matchesRole
  })

  // RESET FILTERS
  const resetFilters = () => {
    setSearch('')
    setRoleFilter('All')
  }

  const hasActiveFilters =
    search !== '' || roleFilter !== 'All'

  return (
    <div className="teams-page">

      {/* BACK BUTTON */}
      <Link to="/teams" className="back-btn">
        <FontAwesomeIcon icon={faArrowLeft} /> Back to Teams
      </Link>

      {/* TEAM HEADER */}
      <div className="team-details-header">

        <div className="team-details-logo">
          {team.logo && (
            <img
              src={team.logo}
              alt={`${team.name} logo`}
              onError={e => {
                e.currentTarget.style.display = 'none'
              }}
            />
          )}
        </div>

        <div className="team-details-info">

          <p>{team.short} | INDIAN PREMIER LEAGUE</p>

          <h1>{team.name}</h1>

          <span>
            <FontAwesomeIcon icon={faLocationDot} /> {team.city}
          </span>

          <span>
            <FontAwesomeIcon icon={faLandmark} /> {team.ground}
          </span>

        </div>

      </div>

      {/* TEAM STATISTICS */}
      <div className="team-details-stats">

        <div>
          <h2>{team.short}</h2>
          <p>TEAM CODE</p>
        </div>

        <div>
          <h2>{team.titles}</h2>
          <p>IPL TITLES</p>
        </div>

        <div>
          <h2>{teamPlayers.length}</h2>
          <p>SQUAD PLAYERS</p>
        </div>

      </div>

      {/* PLAYERS HEADING */}
      <div className="team-players-heading">

        <div>
          <p>MEET THE SQUAD</p>
          <h2>{team.name} Players</h2>
        </div>

        <span>
          {filteredPlayers.length} Players
        </span>

      </div>

      {/* SEARCH AND FILTER */}
      <div className="team-player-controls">

        <div className="team-player-search">
          <FontAwesomeIcon icon={faMagnifyingGlass} />

          <input
            type="text"
            placeholder="Search players by name..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
        >
          {roles.map(role => (
            <option key={role} value={role}>
              {role === 'All' ? 'All Roles' : role}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            className="team-player-reset"
            onClick={resetFilters}
          >
            <FontAwesomeIcon icon={faRotate} /> Reset
          </button>
        )}

      </div>

      {/* PLAYER CARDS */}
      <div className="players-grid">

        {filteredPlayers.length > 0 ? (

          filteredPlayers.map(player => (

            <Link
              to={`/players/${player.id}`}
              className="player-card"
              key={player.id}
            >

              <div className="player-image">
                <img
                  src={player.image}
                  alt={player.name}
                  loading="lazy"
                  onError={e => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              </div>

              <div className="player-info">

                <h2>{player.name}</h2>

                <p>{player.country}</p>

                <span>{player.role}</span>

                <p>Jersey No: {player.jersey ?? 'N/A'}</p>

              </div>

            </Link>

          ))

        ) : (

          <div className="team-no-players">
            <h2>
              {teamPlayers.length === 0
                ? 'No Squad Players Yet!'
                : 'No Players Found!'}
            </h2>

            <p>
              {teamPlayers.length === 0
                ? 'No players have been added to this team yet.'
                : 'Try another search or role filter.'}
            </p>

            {hasActiveFilters && (
              <button
                type="button"
                className="team-player-reset"
                onClick={resetFilters}
              >
                Clear Filters
              </button>
            )}
          </div>

        )}

      </div>

    </div>
  )
}

export default TeamDetails
