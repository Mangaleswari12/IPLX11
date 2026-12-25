import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { usePlayers } from '../context/PlayerContext'
import NewsCarousel from '../components/NewsCarousel'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBaseballBatBall,
  faTrophy,
  faFire,
  faChartLine,
  faBolt,
  faBuilding,
  faScaleBalanced,
  faBullseye,
  faClipboardList,
  faArrowRight,
  faArrowUpRightFromSquare
} from '@fortawesome/free-solid-svg-icons'

const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

function Home() {
  const { players } = usePlayers()

  const [teams, setTeams] = useState([])

  // Featured Players Carousel
  const carouselRef = useRef(null)

  const featuredNames = ['dhoni', 'kohli', 'rohit', 'hardik']

  const featuredPlayers = featuredNames
    .map(name =>
      players.find(player =>
        (player.name || '').toLowerCase().includes(name)
      )
    )
    .filter(Boolean)

  const scrollCarousel = (direction) => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({
        left: direction * carouselRef.current.clientWidth,
        behavior: 'smooth'
      })
    }
  }

  // Automatic Featured Players Carousel
  useEffect(() => {
    const carousel = carouselRef.current

    if (!carousel || featuredPlayers.length <= 1) return

    const interval = setInterval(() => {
      const firstCard = carousel.querySelector('.iplx-home-player-card')

      if (!firstCard) return

      const cardWidth = firstCard.offsetWidth
      const gap = 20

      const maxScroll = carousel.scrollWidth - carousel.clientWidth

      if (carousel.scrollLeft >= maxScroll - 5) {
        carousel.scrollTo({
          left: 0,
          behavior: 'smooth'
        })
      } else {
        carousel.scrollBy({
          left: cardWidth + gap,
          behavior: 'smooth'
        })
      }
    }, 3000)

    return () => clearInterval(interval)
  }, [featuredPlayers.length])

  // Fetch Teams
  useEffect(() => {
    const fetchTeams = async () => {
      try {
        const response = await fetch(`${API_URL}/teams/`)

        if (!response.ok) {
          throw new Error('Failed to fetch teams')
        }

        const data = await response.json()
        setTeams(data.teams || [])
      } catch (error) {
        console.error('Teams Error:', error)
      }
    }

    fetchTeams()
  }, [])

  const featuredTeams = teams.slice(0, 10)

  // Scroll Reveal Animation
  useEffect(() => {
    const elements = document.querySelectorAll('.iplx-home-reveal')

    if (!('IntersectionObserver' in window)) {
      elements.forEach(element =>
        element.classList.add('iplx-home-visible')
      )
      return
    }

    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('iplx-home-visible')
            observer.unobserve(entry.target)
          }
        })
      },
      { threshold: 0.1 }
    )

    elements.forEach(element => {
      if (!element.classList.contains('iplx-home-visible')) {
        observer.observe(element)
      }
    })

    return () => observer.disconnect()
  }, [players, teams])

  return (
    <div className="iplx-home">

      {/* HERO SECTION */}
      <section className="iplx-home-hero">
        <div className="iplx-home-hero-content">

          <span className="iplx-home-tag">
            THE ULTIMATE IPL EXPERIENCE
          </span>

          <h1>
            EVERY BALL.
            <br />
            EVERY <span>BOUNDARY.</span>
            <br />
            EVERY MOMENT.
          </h1>

          <p>
            Your ultimate destination for IPL cricket.
            Explore players, teams, matches, records and everything
            happening in the world of IPL.
          </p>

          <div className="iplx-home-hero-buttons">
            <Link to="/players" className="iplx-home-primary-btn">
              Explore Players <span>→</span>
            </Link>

            <Link to="/matches" className="iplx-home-outline-btn">
              Match Centre
            </Link>
          </div>

          <div className="iplx-home-hero-bottom">
            <span>
              <FontAwesomeIcon icon={faBaseballBatBall} /> THE GAME NEVER STOPS
            </span>
            <span>EST. IPLX11</span>
          </div>
        </div>

        <div className="iplx-home-hero-visual">

          <div className="iplx-home-orbit orbit-one"></div>
          <div className="iplx-home-orbit orbit-two"></div>

          <div className="iplx-home-ball">
            <FontAwesomeIcon icon={faBaseballBatBall} />
          </div>

          <div className="iplx-home-floating-card card-one">
            <span>
              <FontAwesomeIcon icon={faTrophy} />
            </span>
            <div>
              <strong>10 TEAMS</strong>
              <small>One League</small>
            </div>
          </div>

          <div className="iplx-home-floating-card card-two">
            <span>
              <FontAwesomeIcon icon={faFire} />
            </span>
            <div>
              <strong>IPL ACTION</strong>
              <small>All in one place</small>
            </div>
          </div>

          <div className="iplx-home-hero-number">11</div>
        </div>
      </section>

      {/* QUICK STATS */}
      <section className="iplx-home-stats">

        <div className="iplx-home-stat">
          <span>
            <FontAwesomeIcon icon={faTrophy} />
          </span>
          <div>
            <h2>{teams.length}</h2>
            <p>IPL TEAMS</p>
          </div>
        </div>

        <div className="iplx-home-stat">
          <span>
            <FontAwesomeIcon icon={faBaseballBatBall} />
          </span>
          <div>
            <h2>{players.length}+</h2>
            <p>PLAYERS</p>
          </div>
        </div>

        <div className="iplx-home-stat">
          <span>
            <FontAwesomeIcon icon={faChartLine} />
          </span>
          <div>
            <h2>ALL</h2>
            <p>PLAYER STATS</p>
          </div>
        </div>

        <div className="iplx-home-stat">
          <span>
            <FontAwesomeIcon icon={faBolt} />
          </span>
          <div>
            <h2>IPL</h2>
            <p>CRICKET HUB</p>
          </div>
        </div>

      </section>

      {/* FEATURED PLAYERS CAROUSEL */}
      <section className="iplx-home-section">

        <div className="iplx-home-section-heading iplx-home-reveal">
          <div>
            <span className="iplx-home-subtitle">THE STARS OF IPL</span>
            <h2>Featured <span>Players</span></h2>
            <p>Explore the players who make the game special.</p>
          </div>

          <Link to="/players" className="iplx-home-view-all">
            View All Players →
          </Link>
        </div>

        <div className="iplx-player-carousel-wrapper">

          {/* Previous Button */}
          <button
            className="iplx-carousel-arrow"
            onClick={() => scrollCarousel(-1)}
            aria-label="Previous players"
          >
            &#10094;
          </button>

          {/* Carousel Cards */}
          <div
            className="iplx-home-player-grid"
            ref={carouselRef}
          >
            {featuredPlayers.map((player, index) => (
              <Link
                to={`/players/${player.id}`}
                className="iplx-home-player-card iplx-home-reveal"
                key={player.id || index}
              >
                <div className="iplx-home-player-image">

                  {player.image ? (
                    <img src={player.image} alt={player.name} />
                  ) : (
                    <span>
                      <FontAwesomeIcon icon={faBaseballBatBall} />
                    </span>
                  )}

                  <span className="iplx-home-player-number">
                    0{index + 1}
                  </span>

                </div>

                <div className="iplx-home-player-info">
                  <h3>{player.name}</h3>

                  <p>{player.role || 'Cricket Player'}</p>

                  <div className="iplx-home-player-team">
                    {player.team || 'IPL Player'}
                    <span>
                      <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}

            {featuredPlayers.length === 0 && (
              <p className="home-empty">
                Featured players are not available.
              </p>
            )}
          </div>

          {/* Next Button */}
          <button
            className="iplx-carousel-arrow"
            onClick={() => scrollCarousel(1)}
            aria-label="Next players"
          >
            &#10095;
          </button>

        </div>
      </section>
         <NewsCarousel />

      {/* TEAMS SECTION */}
      <section className="iplx-home-teams-section">

        <div className="iplx-home-section-heading iplx-home-reveal">
          <div>
            <span className="iplx-home-subtitle">TEN TEAMS. ONE BATTLE.</span>
            <h2>Choose Your <span>Team</span></h2>
            <p>Explore all ten IPL franchises and their squads.</p>
          </div>

          <Link to="/teams" className="iplx-home-view-all">
            All Teams →
          </Link>
        </div>

        <div className="iplx-home-team-grid">
          {featuredTeams.map((team, index) => (
            <Link
              to={`/teams/${team.id}`}
              className="iplx-home-team-card iplx-home-reveal"
              key={team.id}
            >
              <div className="iplx-home-team-number">
                0{index + 1}
              </div>

              <div className="iplx-home-team-icon">
                <FontAwesomeIcon icon={faTrophy} />
              </div>

              <h3>{team.name}</h3>

              <p>{team.short_name || team.city || 'IPL Franchise'}</p>

              <span className="iplx-home-team-arrow">
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* IPL 2027 SECTION */}
      <section className="iplx-home-2027-section iplx-home-reveal">

        <div className="iplx-home-2027-content">
          <span className="iplx-home-subtitle">
            THE NEXT CHAPTER BEGINS
          </span>

          <h2>
            IPL <span>2027</span>
          </h2>

          <p>
            Follow player retentions, trades, released players,
            team purse and auction updates in one place.
          </p>

          <Link to="/ipl-2027" className="iplx-home-primary-btn">
            Explore IPL 2027 <span>→</span>
          </Link>
        </div>

        <div className="iplx-home-2027-number">2027</div>

      </section>

      {/* EXPLORE SECTION */}
      <section className="iplx-home-section">

        <div className="iplx-home-section-heading iplx-home-reveal">
          <div>
            <span className="iplx-home-subtitle">EXPLORE IPLX11</span>
            <h2>Your Cricket <span>Universe</span></h2>
            <p>Everything you need, just one click away.</p>
          </div>
        </div>

        <div className="iplx-home-explore-grid">

          <Link to="/matches" className="iplx-home-explore-card iplx-home-reveal">
            <span>
              <FontAwesomeIcon icon={faBuilding} />
            </span>
            <h3>Match Centre</h3>
            <p>Explore IPL match information.</p>
            <b>Explore →</b>
          </Link>

          <Link to="/compare" className="iplx-home-explore-card iplx-home-reveal">
            <span>
              <FontAwesomeIcon icon={faScaleBalanced} />
            </span>
            <h3>Player Comparison</h3>
            <p>Compare your favourite players.</p>
            <b>Compare →</b>
          </Link>

          <Link to="/fan-zone" className="iplx-home-explore-card iplx-home-reveal">
            <span>
              <FontAwesomeIcon icon={faBullseye} />
            </span>
            <h3>Fan Zone</h3>
            <p>Polls, quizzes and fan activities.</p>
            <b>Join Now →</b>
          </Link>

          <Link to="/ipl-2027" className="iplx-home-explore-card iplx-home-reveal">
            <span>
              <FontAwesomeIcon icon={faClipboardList} />
            </span>
            <h3>IPL 2027 Tracker</h3>
            <p>Track the upcoming IPL season.</p>
            <b>View Tracker →</b>
          </Link>

        </div>
      </section>

      {/* FINAL BANNER */}
      <section className="iplx-home-final-banner iplx-home-reveal">

        <span>THIS IS MORE THAN CRICKET</span>

        <h2>
          LIVE THE <span>IPL</span> MOMENT.
        </h2>

        <p>
          Your passion. Your team. Your game.
          Everything starts here.
        </p>

        <Link to="/teams" className="iplx-home-primary-btn">
          Start Exploring <span>→</span>
        </Link>

      </section>

    </div>
  )
}

export default Home