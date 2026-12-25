import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from 'recharts'
import { useParams, Link } from 'react-router-dom'
import { usePlayers } from '../context/PlayerContext'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChartColumn,
  faBaseballBatBall,
  faFire,
  faBullseye
} from '@fortawesome/free-solid-svg-icons'

function formatLabel(key) {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (letter) => letter.toUpperCase())
}

function StatGroup({ title, data }) {
  if (!data || typeof data !== 'object') return null

  const entries = Object.entries(data).filter(
    ([, value]) =>
      value !== null &&
      value !== undefined &&
      typeof value !== 'object' &&
      value !== ''
  )

  if (entries.length === 0) return null

  return (
    <div className="stats-group">
      <h3>{title}</h3>
      <div className="stats-grid">
        {entries.map(([key, value]) => (
          <div className="stat-box" key={key}>
            <span>{formatLabel(key)}</span>
            <h2>
              {typeof value === 'number'
                ? value.toLocaleString('en-IN')
                : value}
            </h2>
          </div>
        ))}
      </div>
    </div>
  )
}

function PerformanceChart({ seasonStats = [] }) {
  if (!seasonStats.length) {
    return (
      <div className="chart-empty-state">
        <h3>Performance Chart</h3>
        <p>Verified season-wise statistics available aanadhum chart display aagum.</p>
      </div>
    )
  }

  return (
    <section className="performance-chart-section">
      <h2>Season-wise Runs Performance</h2>

      <div className="performance-chart">
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={seasonStats}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="year" />
            <YAxis />
            <Tooltip />
            <Bar
              dataKey="runs"
              name="Runs"
              fill="#FFC928"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}

function SeasonStats({ seasonStats = [] }) {
  return (
    <section className="season-stats-section">
      <div className="stats-heading">
        <p>SEASON PERFORMANCE</p>
        <h2>SEASON-WISE IPL STATISTICS</h2>
      </div>

      {seasonStats.length > 0 ? (
        <div className="season-table-wrapper">
          <table className="season-stats-table">
            <thead>
              <tr>
                <th>Season</th>
                <th>Matches</th>
                <th>Runs</th>
                <th>Average</th>
                <th>Strike Rate</th>
                <th>Wickets</th>
              </tr>
            </thead>

            <tbody>
              {seasonStats.map((season) => (
                <tr key={season.year}>
                  <td>{season.year}</td>
                  <td>{season.matches ?? '-'}</td>
                  <td>{season.runs ?? '-'}</td>
                  <td>{season.average ?? '-'}</td>
                  <td>{season.strikeRate ?? '-'}</td>
                  <td>{season.wickets ?? '-'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="season-empty-state">
          <span><FontAwesomeIcon icon={faChartColumn} /></span>
          <h3>Season Statistics Coming Soon</h3>
          <p>
            Verified season-wise IPL performance data will be
            displayed here.
          </p>
        </div>
      )}
    </section>
  )
}

function PlayerProfile() {
  const { id } = useParams()
  const { players } = usePlayers()

  const player = players.find(
    (p) => Number(p.id) === Number(id)
  )

  if (!player) {
    return (
      <div className="profile-not-found">
        <h2>Player Not Found</h2>
        <p>This player is not available.</p>
        <Link to="/players">← Back to Players</Link>
      </div>
    )
  }

  const stats = player.stats || {}
  const iplBatting = stats.ipl?.batting

  const formats = {
    test: 'TEST CRICKET',
    odi: 'ONE DAY INTERNATIONAL',
    t20i: 'T20 INTERNATIONAL',
  }

  const careerSummary = iplBatting
    ? [
        { label: 'IPL Matches', value: iplBatting.matches, icon: faBaseballBatBall },
        { label: 'IPL Runs', value: iplBatting.runs, icon: faFire },
        { label: 'Batting Average', value: iplBatting.average, icon: faChartColumn },
        { label: 'Centuries', value: iplBatting.hundreds, icon: faBullseye },
      ]
    : []

  return (
    <div className="profile-page">
      <Link to="/players" className="back-btn">
        ← Back to Players
      </Link>

      {/* PLAYER HEADER */}
      <div className="profile-card">
        <div className="profile-image">
          <img
            src={player.image}
            alt={player.name}
            onError={(e) => {
              e.currentTarget.style.display = 'none'
            }}
          />
        </div>

        <div className="profile-info">
          <p className="profile-tag">IPLX11 PLAYER PROFILE</p>
          <h1>{player.name}</h1>
          <p>{player.country}</p>

          <div className="profile-details">
            <div>
              <span>ROLE</span>
              <h3>{player.role || 'N/A'}</h3>
            </div>

            <div>
              <span>JERSEY NUMBER</span>
              <h3>{player.jersey ?? 'N/A'}</h3>
            </div>

            <div>
              <span>TEAM</span>
              <h3>{player.team || 'N/A'}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* IPL CAREER OVERVIEW */}
      {careerSummary.length > 0 && (
        <section className="profile-overview">
          <div className="stats-heading">
            <p>IPL CAREER HIGHLIGHTS</p>
            <h2>CAREER OVERVIEW</h2>
          </div>

          <div className="profile-overview-grid">
            {careerSummary.map((item) => (
              <div className="profile-overview-card" key={item.label}>
                <span>
                  <FontAwesomeIcon icon={item.icon} />
                </span>
                <h2>
                  {typeof item.value === 'number'
                    ? item.value.toLocaleString('en-IN')
                    : item.value ?? '-'}
                </h2>
                <p>{item.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* SEASON-WISE STATISTICS */}
      <SeasonStats seasonStats={player.seasonStats || []} />

      {/* SEASON-WISE PERFORMANCE CHART */}
      <PerformanceChart seasonStats={player.seasonStats || []} />

      {/* IPL CAREER STATISTICS */}
      <section className="career-stats">
        <div className="stats-heading">
          <p>PLAYER PERFORMANCE</p>
          <h2>CAREER STATISTICS</h2>
        </div>

        {stats.ipl && (
          <div className="format-section">
            <h2>IPL CAREER STATISTICS</h2>

            <StatGroup title="Batting Statistics" data={stats.ipl.batting} />
            <StatGroup title="Bowling Statistics" data={stats.ipl.bowling} />
            <StatGroup title="Fielding Statistics" data={stats.ipl.fielding} />
          </div>
        )}

        {/* INTERNATIONAL STATISTICS */}
        {stats.international && (
          <>
            <h2 className="stats-section-title">INTERNATIONAL CRICKET</h2>

            {Object.entries(stats.international).map(([format, groups]) => (
              <div className="format-section" key={format}>
                <h2>{formats[format] || format.toUpperCase()}</h2>

                <StatGroup title="Batting Statistics" data={groups?.batting} />
                <StatGroup title="Bowling Statistics" data={groups?.bowling} />
                <StatGroup title="Fielding Statistics" data={groups?.fielding} />
              </div>
            ))}
          </>
        )}

        {/* WORLD CUP RECORDS */}
        {stats.worldCup && (
          <div className="format-section">
            <h2>WORLD CUP RECORDS</h2>

            {Object.entries(stats.worldCup).map(([tournament, data]) => (
              <StatGroup
                key={tournament}
                title={formatLabel(tournament)}
                data={data}
              />
            ))}
          </div>
        )}

        {/* ACHIEVEMENTS */}
        {stats.achievements && (
          <div className="format-section">
            <h2>CAREER ACHIEVEMENTS</h2>

            {Object.entries(stats.achievements).map(([category, items]) => {
              if (!Array.isArray(items) || items.length === 0) {
                return null
              }

              return (
                <div className="achievement-group" key={category}>
                  <h3>{formatLabel(category)}</h3>
                  <ul>
                    {items.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        )}

        {!stats.ipl &&
          !stats.international &&
          !stats.worldCup &&
          !stats.achievements && (
            <div className="profile-no-stats">
              <h3>Statistics Not Available</h3>
              <p>Career statistics have not been added for this player yet.</p>
            </div>
          )}
      </section>

      {/* FOOTER */}
      <div className="profile-footer">
        <Link to="/players">
          EXPLORE MORE PLAYERS →
        </Link>
      </div>
    </div>
  )
}

export default PlayerProfile