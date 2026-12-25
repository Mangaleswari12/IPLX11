import { useState, useEffect } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faLock,
  faRightLeft,
  faBan,
  faGavel,
  faCoins,
  faUsers,
  faInfoCircle,
  faGlobe,
  faFlag,
  faTrophy,
  faCalendarDays,
  faBaseballBatBall,
  faCheckCircle,
  faXmark
} from '@fortawesome/free-solid-svg-icons'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function IPL2027() {
  const [retainedPlayers, setRetainedPlayers] = useState([])
  const [retainedLoading, setRetainedLoading] = useState(true)
  const [retainedError, setRetainedError] = useState('')

  const [releasedPlayers, setReleasedPlayers] = useState([])
  const [releasedLoading, setReleasedLoading] = useState(true)
  const [releasedError, setReleasedError] = useState('')

  const [activeTab, setActiveTab] = useState('All')
  const [selectedTeam, setSelectedTeam] = useState('')
  const [teamSearch, setTeamSearch] = useState('')
  const [teamFilter, setTeamFilter] = useState('All Teams')
  const [selectedSection, setSelectedSection] = useState('')
  const [retainedSearch, setRetainedSearch] = useState('')
  const [retainedFilter, setRetainedFilter] = useState('All Players')
  const [selectedPurseTeam, setSelectedPurseTeam] = useState('')
  const [releaseSearch, setReleaseSearch] = useState('')
  const [releaseFilter, setReleaseFilter] = useState('All')
  const [selectedReleasedTeam, setSelectedReleasedTeam] = useState('')

  // BACKEND TRADES STATE
  const [trades, setTrades] = useState([])
  const [tradesLoading, setTradesLoading] = useState(true)
  const [tradesError, setTradesError] = useState('')

  // BACKEND TEAM PURSE STATE
  const [teamPurse, setTeamPurse] = useState([])
  const [purseLoading, setPurseLoading] = useState(true)
  const [purseError, setPurseError] = useState('')

  // SEASON COUNTDOWN STATE
  const [auctionCountdown, setAuctionCountdown] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0
  })

  // SEASON SETTINGS FROM BACKEND
  const [seasonSettings, setSeasonSettings] = useState({
    date: '2027-03-27',
    time: '19:30:00',
    venue: 'To be announced'
  })

  // FETCH IPL 2027 TRADES FROM BACKEND
  useEffect(() => {
    const fetchTrades = async () => {
      try {
        setTradesLoading(true)
        setTradesError('')

        const response = await fetch(
          `${API_URL}/ipl-2027/trades`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch IPL 2027 trades')
        }

        const data = await response.json()
        setTrades(data)

      } catch (error) {
        console.error('Trades API Error:', error)
        setTradesError('Unable to load trades. Please try again.')
      } finally {
        setTradesLoading(false)
      }
    }

    fetchTrades()
  }, [])

  // FETCH RETAINED PLAYERS FROM BACKEND
  useEffect(() => {
    const fetchRetainedPlayers = async () => {
      try {
        setRetainedLoading(true)
        setRetainedError('')

        const response = await fetch(
          `${API_URL}/ipl-2027/retained`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch retained players')
        }

        const data = await response.json()
        setRetainedPlayers(data)

      } catch (error) {
        console.error('Retained Players API Error:', error)
        setRetainedError('Unable to load retained players.')
      } finally {
        setRetainedLoading(false)
      }
    }

    fetchRetainedPlayers()
  }, [])

  // FETCH RELEASED PLAYERS FROM BACKEND
  useEffect(() => {
    const fetchReleasedPlayers = async () => {
      try {
        setReleasedLoading(true)
        setReleasedError('')

        const response = await fetch(
          `${API_URL}/ipl-2027/released`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch released players')
        }

        const data = await response.json()
        setReleasedPlayers(data)

      } catch (error) {
        console.error('Released Players API Error:', error)
        setReleasedError('Unable to load released players.')
      } finally {
        setReleasedLoading(false)
      }
    }

    fetchReleasedPlayers()
  }, [])

  // FETCH TEAM PURSE FROM BACKEND
  useEffect(() => {
    const fetchTeamPurse = async () => {
      try {
        setPurseLoading(true)
        setPurseError('')

        const response = await fetch(
          `${API_URL}/ipl-2027/purse`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch team purse')
        }

        const data = await response.json()
        setTeamPurse(data)

      } catch (error) {
        console.error('Team Purse API Error:', error)
        setPurseError('Unable to load team purse. Please try again.')
      } finally {
        setPurseLoading(false)
      }
    }

    fetchTeamPurse()
  }, [])

  // FETCH SEASON SETTINGS FROM BACKEND
  useEffect(() => {
    const fetchSeasonSettings = async () => {
      try {
        const response = await fetch(
          `${API_URL}/ipl-2027/season-settings`
        )

        if (!response.ok) {
          throw new Error('Failed to fetch season settings')
        }

        const data = await response.json()

        setSeasonSettings({
          date: data.season_start_date,
          time: data.season_start_time,
          venue: data.season_venue
        })

      } catch (error) {
        console.error('Season Settings API Error:', error)
      }
    }

    fetchSeasonSettings()
  }, [])

  // FORMAT TRADE DATE
  const formatTradeDate = date => {
    if (!date) return ''

    const parsedDate = new Date(`${date}T00:00:00`)

    if (Number.isNaN(parsedDate.getTime())) {
      return date
    }

    return parsedDate.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  // SEASON COUNTDOWN TIMER
  useEffect(() => {
    const targetDate = new Date(
      `${seasonSettings.date}T${seasonSettings.time.slice(0, 5)}:00+05:30`
    ).getTime()

    const updateCountdown = () => {
      const difference = targetDate - Date.now()

      if (difference <= 0) {
        setAuctionCountdown({
          days: 0,
          hours: 0,
          minutes: 0,
          seconds: 0
        })
        return
      }

      setAuctionCountdown({
        days: Math.floor(
          difference / (1000 * 60 * 60 * 24)
        ),
        hours: Math.floor(
          (difference / (1000 * 60 * 60)) % 24
        ),
        minutes: Math.floor(
          (difference / (1000 * 60)) % 60
        ),
        seconds: Math.floor(
          (difference / 1000) % 60
        )
      })
    }

    updateCountdown()

    const timer = setInterval(updateCountdown, 1000)

    return () => clearInterval(timer)
  }, [seasonSettings.date, seasonSettings.time])

  // FORMAT SEASON DATE
  const [year, month, day] = seasonSettings.date.split('-').map(Number)

  const formattedSeasonDate = new Date(
    year,
    month - 1,
    day
  ).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  // FORMAT SEASON TIME
  const [seasonHours, seasonMinutes] = seasonSettings.time
    .slice(0, 5)
    .split(':')
    .map(Number)

  const formattedSeasonTime = `${
    seasonHours % 12 || 12
  }:${String(seasonMinutes).padStart(2, '0')} ${
    seasonHours >= 12 ? 'PM' : 'AM'
  } IST`

  const categories = [
    'All',
    'Retentions',
    'Trades',
    'Released',
    'Auction',
    'Team Purse'
  ]

  const trackerSections = [
    {
      id: 1,
      title: 'Player Retentions',
      description: 'Players retained by each IPL franchise for the 2027 season.',
      icon: faLock,
      category: 'Retentions'
    },
    {
      id: 2,
      title: 'Player Trades',
      description: 'Confirmed player transfers between IPL franchises.',
      icon: faRightLeft,
      category: 'Trades'
    },
    {
      id: 3,
      title: 'Released Players',
      description: 'Players officially released by their respective teams.',
      icon: faBan,
      category: 'Released'
    },
    {
      id: 4,
      title: 'Auction Tracker',
      description: 'Auction schedule, player list and confirmed signings.',
      icon: faGavel,
      category: 'Auction'
    },
    {
      id: 5,
      title: 'Team Purse',
      description: 'Available budget and remaining purse of each franchise.',
      icon: faCoins,
      category: 'Team Purse'
    },
    {
      id: 6,
      title: 'Squad Tracker',
      description: 'Track the updated squad of all 10 IPL franchises.',
      icon: faUsers,
      category: 'All'
    }
  ]

  const teams = [
    {
      short: 'CSK',
      name: 'Chennai Super Kings',
      ground: 'M. A. Chidambaram Stadium',
      titles: 5
    },
    {
      short: 'MI',
      name: 'Mumbai Indians',
      ground: 'Wankhede Stadium',
      titles: 5
    },
    {
      short: 'RCB',
      name: 'Royal Challengers Bengaluru',
      ground: 'M. Chinnaswamy Stadium',
      titles: 2
    },
    {
      short: 'KKR',
      name: 'Kolkata Knight Riders',
      ground: 'Eden Gardens',
      titles: 3
    },
    {
      short: 'SRH',
      name: 'Sunrisers Hyderabad',
      ground: 'Rajiv Gandhi International Cricket Stadium',
      titles: 1
    },
    {
      short: 'RR',
      name: 'Rajasthan Royals',
      ground: 'Sawai Mansingh Stadium',
      titles: 1
    },
    {
      short: 'DC',
      name: 'Delhi Capitals',
      ground: 'Arun Jaitley Stadium',
      titles: 0
    },
    {
      short: 'PBKS',
      name: 'Punjab Kings',
      ground: 'New PCA Stadium',
      titles: 0
    },
    {
      short: 'GT',
      name: 'Gujarat Titans',
      ground: 'Narendra Modi Stadium',
      titles: 1
    },
    {
      short: 'LSG',
      name: 'Lucknow Super Giants',
      ground: 'BRSABV Ekana Cricket Stadium',
      titles: 0
    }
  ]

  const filteredSections = activeTab === 'All'
    ? trackerSections
    : trackerSections.filter(section => section.category === activeTab)

  // TEAM SEARCH AND FILTER
  const filteredTeams = teams.filter(team => {
    const matchesSearch =
      team.name.toLowerCase().includes(teamSearch.toLowerCase()) ||
      team.short.toLowerCase().includes(teamSearch.toLowerCase())

    const matchesFilter =
      teamFilter === 'All Teams' ||
      (teamFilter === 'Teams with IPL Titles' && team.titles > 0) ||
      (teamFilter === 'Teams without IPL Titles' && team.titles === 0)

    return matchesSearch && matchesFilter
  })

  const selectedTeamDetails = teams.find(
    team => team.short === selectedTeam
  )

  // GET TEAM RETAINED PLAYERS
  const getTeamPlayers = teamShort => {
    return retainedPlayers.find(
      item => item.team === teamShort
    )?.players || []
  }

  // PARSE PLAYER INFORMATION
  const getPlayerDetails = player => {
    const isOverseas = player.includes('*')
    const isTraded = player.includes('(T)')

    const cleanName = player
      .replace('*', '')
      .replace('(T)', '')
      .trim()

    return {
      name: cleanName,
      isOverseas,
      isTraded
    }
  }

  // FILTER RETAINED PLAYERS
  const getFilteredRetainedPlayers = teamShort => {
    return getTeamPlayers(teamShort).filter(player => {
      const details = getPlayerDetails(player)

      const matchesSearch = details.name
        .toLowerCase()
        .includes(retainedSearch.toLowerCase())

      const matchesFilter =
        retainedFilter === 'All Players' ||
        (retainedFilter === 'Overseas' && details.isOverseas) ||
        (retainedFilter === 'Indian' && !details.isOverseas)

      return matchesSearch && matchesFilter
    })
  }

  // FILTER RELEASED PLAYERS
  const getFilteredReleasedPlayers = teamShort => {
    const team = releasedPlayers.find(
      item => item.team === teamShort
    )

    return (team?.players || []).filter(player => {
      const isOverseas = player.includes('*')

      const cleanName = player
        .replace('*', '')
        .trim()

      const matchesSearch = cleanName
        .toLowerCase()
        .includes(releaseSearch.toLowerCase())

      const matchesFilter =
        releaseFilter === 'All' ||
        (releaseFilter === 'Overseas' && isOverseas)

      return matchesSearch && matchesFilter
    })
  }

  // TOTAL RETAINED PLAYERS
  const totalRetained = retainedPlayers.reduce(
    (total, team) => total + team.players.length,
    0
  )

  // TOTAL RETAINED OVERSEAS PLAYERS
  const totalRetainedOverseas = retainedPlayers.reduce(
    (total, team) =>
      total + team.players.filter(player => player.includes('*')).length,
    0
  )

  // TOTAL RELEASED PLAYERS
  const totalReleased = releasedPlayers.reduce(
    (total, team) => total + team.players.length,
    0
  )

  // TOTAL RELEASED OVERSEAS PLAYERS
  const totalReleasedOverseas = releasedPlayers.reduce(
    (total, team) =>
      total + team.players.filter(player => player.includes('*')).length,
    0
  )

  // TEAM PURSE CALCULATIONS
  const totalRemainingPurse = teamPurse.reduce(
    (total, team) => total + Number(team.remaining),
    0
  )

  const totalSlots = teamPurse.reduce(
    (total, team) => total + Number(team.slots),
    0
  )

  const totalOverseasSlots = teamPurse.reduce(
    (total, team) => total + Number(team.overseasSlots),
    0
  )

  // CLOSE SECTION
  const closeSection = () => {
    setSelectedSection('')
    setSelectedPurseTeam('')
    setSelectedReleasedTeam('')
    setSelectedTeam('')
  }

  return (
    <div className="ipl2027-page">

      {/* HEADER */}
      <div className="ipl2027-header">
        <div>
          <p>THE NEXT IPL SEASON</p>
          <h1>IPL 2027 TRACKER</h1>
          <span>
            Retentions, Trades, Auction and Complete Squad Updates
          </span>
        </div>

        <div className="ipl2027-season">
          <h2>2027</h2>
          <p>SEASON TRACKER</p>
        </div>
      </div>

      {/* NOTICE */}
      <div className="ipl2027-notice">
        <span>
          <FontAwesomeIcon icon={faInfoCircle} />
        </span>
        <div>
          <h3>Official Updates Only</h3>
          <p>
            Only verified and officially confirmed IPL 2027
            announcements will be displayed here. Unconfirmed
            rumours will not be treated as official updates.
          </p>
        </div>
      </div>

      {/* OVERVIEW CARDS */}
      <div className="ipl2027-stats">

        <div className="ipl2027-stat-card">
          <span><FontAwesomeIcon icon={faLock} /></span>
          <h3>{totalRetained}</h3>
          <p>Retained Players</p>
        </div>

        <div className="ipl2027-stat-card">
          <span><FontAwesomeIcon icon={faRightLeft} /></span>
          <h3>{trades.length}</h3>
          <p>Players Traded</p>
        </div>

        <div className="ipl2027-stat-card">
          <span><FontAwesomeIcon icon={faBan} /></span>
          <h3>{totalReleased}</h3>
          <p>Released Players</p>
        </div>

        <div className="ipl2027-stat-card">
          <span><FontAwesomeIcon icon={faGavel} /></span>
          <h3>16 DEC</h3>
          <p>2026 Auction</p>
        </div>

      </div>

      {/* TRACKER SECTIONS */}
      <section className="ipl2027-content">

        <div className="ipl2027-section-heading">
          <p>FOLLOW EVERY UPDATE</p>
          <h2>2027 SEASON UPDATES</h2>
        </div>

        {/* FILTER TABS */}
        <div className="ipl2027-tabs">
          {categories.map(category => (
            <button
              key={category}
              className={activeTab === category ? 'active' : ''}
              onClick={() => {
                setActiveTab(category)
                setSelectedSection('')
                setSelectedPurseTeam('')
                setSelectedReleasedTeam('')
                setSelectedTeam('')
              }}
            >
              {category}
            </button>
          ))}
        </div>

        {/* CLICKABLE TRACKER CARDS */}
        <div className="ipl2027-grid">
          {filteredSections.map(section => (
            <div
              className={`ipl2027-card ${
                selectedSection === section.category ? 'selected' : ''
              }`}
              key={section.id}
              role="button"
              tabIndex={0}
              onClick={() => {
                setSelectedSection(section.category)
                setSelectedPurseTeam('')
                setSelectedReleasedTeam('')
                setSelectedTeam('')
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  setSelectedSection(section.category)
                  setSelectedPurseTeam('')
                  setSelectedReleasedTeam('')
                  setSelectedTeam('')
                }
              }}
            >
              <div className="ipl2027-card-icon">
                <FontAwesomeIcon icon={section.icon} />
              </div>

              <h3>{section.title}</h3>
              <p>{section.description}</p>

              <div className="ipl2027-card-status">
                <span></span>
                {section.category === 'Trades'
                  ? `${trades.length} Trades`
                  : section.category === 'Retentions'
                    ? `${totalRetained} Retained Players`
                    : section.category === 'Released'
                      ? `${totalReleased} Released Players`
                      : section.category === 'Team Purse'
                        ? 'View Team Budgets'
                        : 'Click to View Details →'}
              </div>
            </div>
          ))}
        </div>

        {/* CLICKED CARD DETAILS */}
        {selectedSection && (
          <div className="ipl2027-selected-section">

            <button
              className="ipl2027-close-btn"
              onClick={closeSection}
            >
              <FontAwesomeIcon icon={faXmark} /> Close
            </button>

            {/* RETENTIONS */}
            {selectedSection === 'Retentions' && (
              <div>
                <h2>
                  <FontAwesomeIcon icon={faLock} /> IPL 2027 Player Retentions
                </h2>

                <p>
                  Official retained players from all 10 IPL franchises.
                </p>

                <div className="ipl2027-retention-summary">
                  <div>
                    <h3>{totalRetained}</h3>
                    <span>Total Retained Players</span>
                  </div>

                  <div>
                    <h3>{retainedPlayers.length}</h3>
                    <span>IPL Teams</span>
                  </div>

                  <div>
                    <h3>{totalRetainedOverseas}</h3>
                    <span>Overseas Tagged Players</span>
                  </div>
                </div>

                {retainedLoading && (
                  <p className="ipl2027-no-teams">
                    Loading retained players...
                  </p>
                )}

                {retainedError && (
                  <p className="ipl2027-no-teams">
                    {retainedError}
                  </p>
                )}

                {!retainedLoading &&
                  !retainedError &&
                  retainedPlayers.length === 0 && (
                    <p className="ipl2027-no-teams">
                      No retained players available.
                    </p>
                  )}

                {!retainedLoading && !retainedError && (
                  <div className="ipl2027-retained-team-grid">
                    {retainedPlayers.map(item => (
                      <div
                        className={`ipl2027-retained-team ${
                          selectedTeam === item.team ? 'selected' : ''
                        }`}
                        key={item.team}
                        onClick={() => {
                          setSelectedTeam(item.team)
                          setRetainedSearch('')
                          setRetainedFilter('All Players')
                        }}
                      >
                        <h3>{item.team}</h3>
                        <p>{item.players.length} Players</p>
                        <span>View Players →</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* SELECTED TEAM RETAINED PLAYERS */}
                {selectedTeam && (
                  <div className="ipl2027-retained-list">

                    <div className="ipl2027-retained-heading">
                      <div>
                        <h2>{selectedTeam} Retained Players</h2>
                        <p>
                          {getTeamPlayers(selectedTeam).length} players retained
                        </p>
                      </div>

                      <button onClick={() => setSelectedTeam('')}>
                        <FontAwesomeIcon icon={faXmark} /> Close
                      </button>
                    </div>

                    <div className="ipl2027-retained-controls">
                      <input
                        type="text"
                        placeholder="Search player name..."
                        value={retainedSearch}
                        onChange={e => setRetainedSearch(e.target.value)}
                      />

                      <select
                        value={retainedFilter}
                        onChange={e => setRetainedFilter(e.target.value)}
                      >
                        <option>All Players</option>
                        <option>Indian</option>
                        <option>Overseas</option>
                      </select>
                    </div>

                    <div className="ipl2027-retained-player-grid">
                      {getFilteredRetainedPlayers(selectedTeam).map((player, index) => {
                        const details = getPlayerDetails(player)

                        return (
                          <div
                            className="ipl2027-retained-player"
                            key={`${selectedTeam}-${index}`}
                          >
                            <div className="ipl2027-retained-player-number">
                              {String(index + 1).padStart(2, '0')}
                            </div>

                            <div>
                              <h3>{details.name}</h3>

                              <div className="ipl2027-player-badges">
                                <span className={
                                  details.isOverseas ? 'overseas' : 'indian'
                                }>
                                  {details.isOverseas
                                    ? <><FontAwesomeIcon icon={faGlobe} /> Overseas</>
                                    : <><FontAwesomeIcon icon={faFlag} /> Indian</>}
                                </span>

                                {details.isTraded && (
                                  <span className="traded">
                                    <FontAwesomeIcon icon={faRightLeft} /> Traded
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </div>

                    {getFilteredRetainedPlayers(selectedTeam).length === 0 && (
                      <p className="ipl2027-no-teams">
                        No players found.
                      </p>
                    )}

                  </div>
                )}

                <p className="ipl2027-retention-note">
                  * Overseas player | T = Traded player.
                  Individual retention prices are not displayed because
                  player-wise prices are not included here.
                </p>

                <a
                  href="https://www.iplt20.com/news"
                  target="_blank"
                  rel="noreferrer"
                >
                  View Official IPL Updates →
                </a>
              </div>
            )}

            {/* TRADES */}
            {selectedSection === 'Trades' && (
              <div>
                <h2>
                  <FontAwesomeIcon icon={faRightLeft} /> IPL 2027 Player Trades
                </h2>

                <p>
                  {tradesLoading
                    ? 'Loading trades...'
                    : `${trades.length} players in the current trade list.`}
                </p>

                {tradesError && (
                  <p className="ipl2027-no-teams">
                    {tradesError}
                  </p>
                )}

                {!tradesLoading && !tradesError && trades.length === 0 && (
                  <p className="ipl2027-no-teams">
                    No trades available.
                  </p>
                )}

                <div className="ipl2027-selected-trades">
                  {!tradesLoading && !tradesError && trades.map(trade => (
                    <div className="ipl2027-selected-trade" key={trade.id}>
                      <h3>{trade.player}</h3>

                      <div className="ipl2027-trade-transfer">
                        <div>
                          <span>FROM</span>
                          <h3>{trade.fromTeam}</h3>
                        </div>

                        <span className="ipl2027-trade-arrow">→</span>

                        <div>
                          <span>TO</span>
                          <h3>{trade.toTeam}</h3>
                        </div>
                      </div>

                      <span>{formatTradeDate(trade.date)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* RELEASED PLAYERS */}
            {selectedSection === 'Released' && (
              <div>
                <h2>
                  <FontAwesomeIcon icon={faBan} /> IPL 2027 Released Players
                </h2>

                <p>
                  Released players from all 10 IPL franchises.
                  Select a team to view its players.
                </p>

                <div className="ipl2027-release-summary">
                  <div>
                    <h3>{totalReleased}</h3>
                    <span>Total Released Players</span>
                  </div>

                  <div>
                    <h3>{totalReleasedOverseas}</h3>
                    <span>Overseas Tagged Players</span>
                  </div>

                  <div>
                    <h3>{releasedPlayers.length}</h3>
                    <span>IPL Teams</span>
                  </div>
                </div>

                {/* SEARCH AND FILTER */}
                <div className="ipl2027-release-controls">
                  <input
                    type="text"
                    placeholder="Search released player..."
                    value={releaseSearch}
                    onChange={e => setReleaseSearch(e.target.value)}
                  />

                  <select
                    value={releaseFilter}
                    onChange={e => setReleaseFilter(e.target.value)}
                  >
                    <option value="All">All Released Players</option>
                    <option value="Overseas">Overseas Players</option>
                  </select>
                </div>

                {/* RELEASED LOADING */}
                {releasedLoading && (
                  <p className="ipl2027-no-teams">
                    Loading released players...
                  </p>
                )}

                {/* RELEASED ERROR */}
                {releasedError && (
                  <p className="ipl2027-no-teams">
                    {releasedError}
                  </p>
                )}

                {/* RELEASED EMPTY */}
                {!releasedLoading &&
                  !releasedError &&
                  releasedPlayers.length === 0 && (
                    <p className="ipl2027-no-teams">
                      No released players available.
                    </p>
                  )}

                {/* RELEASED TEAM CARDS */}
                {!releasedLoading && !releasedError && (
                  <div className="ipl2027-team-grid">
                    {releasedPlayers.map(team => (
                      <div
                        key={team.team}
                        className={`ipl2027-team-card ${
                          selectedReleasedTeam === team.team ? 'selected' : ''
                        }`}
                        onClick={() => {
                          setSelectedReleasedTeam(
                            selectedReleasedTeam === team.team ? '' : team.team
                          )
                          setReleaseSearch('')
                          setReleaseFilter('All')
                        }}
                      >
                        <h3>{team.team}</h3>
                        <p>{team.players.length} Released Players</p>
                        <small>View Players →</small>
                      </div>
                    ))}
                  </div>
                )}

                {/* SELECTED TEAM RELEASED PLAYERS */}
                {selectedReleasedTeam && (
                  <div className="ipl2027-released-list">

                    <div className="ipl2027-released-heading">
                      <div>
                        <h2>{selectedReleasedTeam} – Released Players</h2>
                        <p>
                          {getFilteredReleasedPlayers(selectedReleasedTeam).length}
                          {' '}players displayed
                        </p>
                      </div>

                      <button onClick={() => setSelectedReleasedTeam('')}>
                        <FontAwesomeIcon icon={faXmark} /> Close
                      </button>
                    </div>

                    <div className="ipl2027-released-grid">

                      {getFilteredReleasedPlayers(selectedReleasedTeam).map((player, index) => {
                        const isOverseas = player.includes('*')
                        const cleanName = player.replace('*', '').trim()

                        return (
                          <div
                            className="ipl2027-released-player"
                            key={`${selectedReleasedTeam}-${index}`}
                          >
                            <h3>{cleanName}</h3>

                            <span>
                              {isOverseas
                                ? <><FontAwesomeIcon icon={faGlobe} /> OVERSEAS</>
                                : 'RELEASED'}
                            </span>
                          </div>
                        )
                      })}

                    </div>

                    {getFilteredReleasedPlayers(selectedReleasedTeam).length === 0 && (
                      <p className="ipl2027-no-teams">
                        No players found.
                      </p>
                    )}

                  </div>
                )}

                <p className="ipl2027-retention-note">
                  * Overseas player. Player details are based on the data
                  maintained in the IPLX11 Backend database.
                </p>

                <a
                  href="https://www.iplt20.com/news"
                  target="_blank"
                  rel="noreferrer"
                >
                  View Official IPL Updates →
                </a>
              </div>
            )}

            {/* AUCTION RESULTS AND SEASON COUNTDOWN */}
            {selectedSection === 'Auction' && (
              <div className="ipl2027-auction-tracker">

                <h2>
                  <FontAwesomeIcon icon={faGavel} /> IPL 2027 Auction Results
                </h2>

                <p>
                  16 December 2026, Goa. 68 players sold. Top buys:
                </p>

                <div className="ipl2027-auction-info">
                  <div><span>MI • ₹28 Cr</span><h3>Matheesha Pathirana</h3></div>
                  <div><span>DC • ₹24 Cr</span><h3>Sonny Baker</h3></div>
                  <div><span>LSG • ₹19.75 Cr</span><h3>Siddharth Joon</h3></div>
                  <div><span>SRH • ₹15.25 Cr</span><h3>B. Yeswanth</h3></div>
                  <div><span>RR • ₹15 Cr</span><h3>Nahid Rana</h3></div>
                  <div><span>KKR • ₹14 Cr</span><h3>Ben Stokes</h3></div>
                </div>

                <h2>
                  <FontAwesomeIcon icon={faBaseballBatBall} /> Season Countdown
                </h2>

                <p>
                  Season starts {formattedSeasonDate}.
                </p>

                {/* COUNTDOWN */}
                <div className="ipl2027-countdown">

                  <div>
                    <h2>{auctionCountdown.days}</h2>
                    <span>DAYS</span>
                  </div>

                  <div>
                    <h2>{auctionCountdown.hours}</h2>
                    <span>HOURS</span>
                  </div>

                  <div>
                    <h2>{auctionCountdown.minutes}</h2>
                    <span>MINUTES</span>
                  </div>

                  <div>
                    <h2>{auctionCountdown.seconds}</h2>
                    <span>SECONDS</span>
                  </div>

                </div>

                {/* SEASON INFORMATION */}
                <div className="ipl2027-auction-info">

                  <div>
                    <span>SEASON START</span>
                    <h3>{formattedSeasonDate}</h3>
                  </div>

                  <div>
                    <span>START TIME</span>
                    <h3>{formattedSeasonTime}</h3>
                  </div>

                  <div>
                    <span>VENUE</span>
                    <h3>{seasonSettings.venue}</h3>
                  </div>

                </div>

                <a
                  href="https://www.iplt20.com/auction/2027"
                  target="_blank"
                  rel="noreferrer"
                >
                  View IPL 2027 Auction Results →
                </a>

              </div>
            )}

            {/* TEAM PURSE */}
            {selectedSection === 'Team Purse' && (
              <div>
                <h2>
                  <FontAwesomeIcon icon={faCoins} /> IPL 2027 Team Purse
                </h2>

                <p>
                  Team-wise remaining auction budget and available slots.
                </p>

                <div className="ipl2027-purse-summary">
                  <div>
                    <h3>₹{totalRemainingPurse.toFixed(2)} Cr</h3>
                    <span>Total Remaining Purse</span>
                  </div>

                  <div>
                    <h3>{totalSlots}</h3>
                    <span>Available Slots</span>
                  </div>

                  <div>
                    <h3>{totalOverseasSlots}</h3>
                    <span>Overseas Slots</span>
                  </div>
                </div>

                {/* TEAM PURSE LOADING */}
                {purseLoading && (
                  <p className="ipl2027-no-teams">
                    Loading team purse...
                  </p>
                )}

                {/* TEAM PURSE ERROR */}
                {purseError && (
                  <p className="ipl2027-no-teams">
                    {purseError}
                  </p>
                )}

                {/* TEAM PURSE EMPTY */}
                {!purseLoading && !purseError && teamPurse.length === 0 && (
                  <p className="ipl2027-no-teams">
                    No team purse data available.
                  </p>
                )}

                {/* TEAM PURSE CARDS */}
                {!purseLoading && !purseError && (
                  <div className="ipl2027-purse-grid">
                    {teamPurse.map(team => (
                      <div
                        key={team.team}
                        className={`ipl2027-purse-card ${
                          selectedPurseTeam === team.team ? 'selected' : ''
                        }`}
                        onClick={() => setSelectedPurseTeam(
                          selectedPurseTeam === team.team ? '' : team.team
                        )}
                      >
                        <h3>{team.team}</h3>
                        <p>Remaining Purse</p>
                        <h2>₹{Number(team.remaining).toFixed(2)} Cr</h2>
                        <span>{team.retained} Players Retained</span>
                        <small>View Budget Details →</small>
                      </div>
                    ))}
                  </div>
                )}

                {/* SELECTED TEAM PURSE DETAILS */}
                {selectedPurseTeam && (
                  <div className="ipl2027-purse-details">

                    {teamPurse
                      .filter(team => team.team === selectedPurseTeam)
                      .map(team => (
                        <div key={team.team}>

                          <h2>{team.team} – Auction Budget</h2>

                          <div className="ipl2027-purse-detail-grid">

                            <div>
                              <span>Total Spent</span>
                              <h3>₹{Number(team.spent).toFixed(2)} Cr</h3>
                            </div>

                            <div>
                              <span>Remaining Purse</span>
                              <h3>₹{Number(team.remaining).toFixed(2)} Cr</h3>
                            </div>

                            <div>
                              <span>Retained Players</span>
                              <h3>{team.retained}</h3>
                            </div>

                            <div>
                              <span>Overseas Players</span>
                              <h3>{team.overseas}</h3>
                            </div>

                            <div>
                              <span>Available Slots</span>
                              <h3>{team.slots}</h3>
                            </div>

                            <div>
                              <span>Overseas Slots</span>
                              <h3>{team.overseasSlots}</h3>
                            </div>

                          </div>

                          <button
                            onClick={() => setSelectedPurseTeam('')}
                          >
                            Close Details
                          </button>

                        </div>
                      ))}

                  </div>
                )}

                <p className="ipl2027-retention-note">
                  Purse values are in crore rupees. Figures are based on
                  the data maintained in the IPL 2027 tracker.
                </p>
              </div>
            )}

            {/* SQUAD TRACKER */}
            {selectedSection === 'All' && (
              <div>
                <h2>
                  <FontAwesomeIcon icon={faUsers} /> IPL 2027 Squad Tracker
                </h2>

                <p>
                  Select any franchise from the Team Squad Tracker below
                  to view its details.
                </p>

                <button
                  className="ipl2027-go-teams"
                  onClick={() => {
                    document.querySelector('.ipl2027-team-section')?.scrollIntoView({
                      behavior: 'smooth'
                    })
                  }}
                >
                  Explore Teams ↓
                </button>
              </div>
            )}

          </div>
        )}

      </section>

      {/* CONFIRMED PLAYER TRADES */}
      <section className="ipl2027-trades-section">

        <div className="ipl2027-section-heading">
          <p>PLAYER TRANSFER UPDATES</p>
          <h2>IPL 2027 TRADES</h2>
          <span>
            {tradesLoading
              ? 'Loading trades...'
              : `${trades.length} players in the current trade list`}
          </span>
        </div>

        {tradesError && (
          <p className="ipl2027-no-teams">
            {tradesError}
          </p>
        )}

        {!tradesLoading && !tradesError && trades.length === 0 && (
          <p className="ipl2027-no-teams">
            No trades available.
          </p>
        )}

        <div className="ipl2027-trades-grid">
          {!tradesLoading && !tradesError && trades.map(trade => (
            <div className="ipl2027-trade-card" key={trade.id}>

              <div className="ipl2027-trade-player">
                <span>PLAYER</span>
                <h3>{trade.player}</h3>
              </div>

              <div className="ipl2027-trade-transfer">
                <div>
                  <span>FROM</span>
                  <h3>{trade.fromTeam}</h3>
                </div>

                <span className="ipl2027-trade-arrow">→</span>

                <div>
                  <span>TO</span>
                  <h3>{trade.toTeam}</h3>
                </div>
              </div>

              <div className="ipl2027-trade-date">
                <span>TRADE DATE</span>
                <p>{formatTradeDate(trade.date)}</p>
              </div>

              <div className="ipl2027-confirmed">
                <FontAwesomeIcon icon={faCheckCircle} /> Trade Entry
              </div>

            </div>
          ))}
        </div>

        <p className="ipl2027-trade-note">
          Trade information is loaded from the IPLX11 Backend database.
        </p>

      </section>

      {/* TEAM TRACKER */}
      <section className="ipl2027-team-section">

        <div className="ipl2027-section-heading">
          <p>ALL 10 FRANCHISES</p>
          <h2>TEAM SQUAD TRACKER</h2>
        </div>

        {/* TEAM SEARCH AND FILTER */}
        <div className="ipl2027-team-controls">

          <input
            type="text"
            placeholder="Search team name..."
            value={teamSearch}
            onChange={e => setTeamSearch(e.target.value)}
          />

          <select
            value={teamFilter}
            onChange={e => setTeamFilter(e.target.value)}
          >
            <option>All Teams</option>
            <option>Teams with IPL Titles</option>
            <option>Teams without IPL Titles</option>
          </select>

        </div>

        {/* TEAM CARDS */}
        <div className="ipl2027-team-grid">

          {filteredTeams.map(team => (
            <div
              className={`ipl2027-team-card ${
                selectedTeam === team.short ? 'selected' : ''
              }`}
              key={team.short}
              onClick={() => setSelectedTeam(
                selectedTeam === team.short ? '' : team.short
              )}
            >
              <h3>{team.short}</h3>
              <p>{team.name}</p>
              <span>
                <FontAwesomeIcon icon={faTrophy} /> {team.titles} IPL Titles
              </span>
              <small>
                {getTeamPlayers(team.short).length} Retained Players
              </small>
              <small>View Team Details →</small>
            </div>
          ))}

        </div>

        {filteredTeams.length === 0 && (
          <p className="ipl2027-no-teams">
            No teams found.
          </p>
        )}

        {/* SELECTED TEAM DETAILS */}
        {selectedTeamDetails && (
          <div className="ipl2027-selected-team">

            <h2>{selectedTeamDetails.name}</h2>

            <div className="ipl2027-team-info">

              <div>
                <span>TEAM</span>
                <h3>{selectedTeamDetails.short}</h3>
              </div>

              <div>
                <span>HOME GROUND</span>
                <h3>{selectedTeamDetails.ground}</h3>
              </div>

              <div>
                <span>IPL TITLES</span>
                <h3>{selectedTeamDetails.titles}</h3>
              </div>

            </div>

            <div className="ipl2027-squad-pending">
              <h3>
                {selectedTeamDetails.short} – IPL 2027 Squad
              </h3>

              <p>
                {getTeamPlayers(selectedTeamDetails.short).length} retained
                players in the retention list.
              </p>

              <button
                onClick={() => {
                  setSelectedSection('Retentions')
                  setActiveTab('Retentions')
                  setRetainedSearch('')
                  setRetainedFilter('All Players')
                  setSelectedTeam(selectedTeamDetails.short)

                  setTimeout(() => {
                    document.querySelector('.ipl2027-selected-section')?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start'
                    })
                  }, 200)
                }}
              >
                View Retained Players →
              </button>
            </div>

            <button onClick={() => setSelectedTeam('')}>
              Close
            </button>

          </div>
        )}

      </section>

    </div>
  )
}

export default IPL2027