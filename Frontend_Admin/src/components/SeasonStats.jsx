import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faChartLine
} from '@fortawesome/free-solid-svg-icons'

function SeasonStats({ seasonStats = [] }) {
  if (!seasonStats || seasonStats.length === 0) {
    return (
      <section className="season-stats-section">
        <div className="season-stats-heading">
          <h2>Season-wise IPL Performance</h2>
          <p>Player performance across IPL seasons</p>
        </div>

        <div className="season-empty-state">
          <FontAwesomeIcon
            icon={faChartLine}
            className="season-empty-icon"
          />

          <h3>Season Statistics Coming Soon</h3>

          <p>
            Verified season-wise performance data will be displayed here.
          </p>
        </div>
      </section>
    )
  }

  return (
    <section className="season-stats-section">
      <div className="season-stats-heading">
        <h2>Season-wise IPL Performance</h2>
        <p>Player performance across IPL seasons</p>
      </div>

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
    </section>
  )
}

export default SeasonStats