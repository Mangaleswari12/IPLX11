import { useEffect, useState } from 'react'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faBrain,
  faVoteYea,
  faComments,
  faTrophy,
  faMedal,
  faBaseballBatBall,
  faCheckCircle,
  faUserCircle
} from '@fortawesome/free-solid-svg-icons'

const API = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/fan-zone`

const getUserHeaders = () => {
  const token = sessionStorage.getItem('iplx11-user-token')

  if (!token) {
    throw new Error('Please login again to continue.')
  }

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }
}

function FanZone() {
  const players = [
    'MS Dhoni',
    'Virat Kohli',
    'Rohit Sharma',
    'AB de Villiers'
  ]

  const questions = [
    {
      question: "What is MS Dhoni's famous jersey number?",
      options: ['10', '7', '18', '45'],
      answer: '7'
    },
    {
      question: 'Which country won the 2023 ODI World Cup?',
      options: ['India', 'Australia', 'England', 'New Zealand'],
      answer: 'Australia'
    },
    {
      question: 'Who is known as the Hitman?',
      options: ['Virat Kohli', 'Rohit Sharma', 'MS Dhoni', 'Sachin Tendulkar'],
      answer: 'Rohit Sharma'
    },
    {
      question: 'Who is known as the King of Cricket?',
      options: ['AB de Villiers', 'Chris Gayle', 'Virat Kohli', 'Rohit Sharma'],
      answer: 'Virat Kohli'
    },
    {
      question: 'Which player is famous for the helicopter shot?',
      options: ['MS Dhoni', 'Jasprit Bumrah', 'Hardik Pandya', 'Ravindra Jadeja'],
      answer: 'MS Dhoni'
    }
  ]

  let currentUser = {}

  try {
    currentUser = JSON.parse(
      sessionStorage.getItem('heli7-current-user') || '{}'
    )
  } catch {
    currentUser = {}
  }

  const userId = currentUser.id

  const [selectedPlayer, setSelectedPlayer] = useState('')
  const [voted, setVoted] = useState(false)

  const [voteCounts, setVoteCounts] = useState({
    'MS Dhoni': 0,
    'Virat Kohli': 0,
    'Rohit Sharma': 0,
    'AB de Villiers': 0
  })

  const [voteLoading, setVoteLoading] = useState(false)

  const [questionIndex, setQuestionIndex] = useState(0)
  const [quizAnswer, setQuizAnswer] = useState('')
  const [score, setScore] = useState(0)
  const [quizFinished, setQuizFinished] = useState(false)
  const [quizStarted, setQuizStarted] = useState(false)

  const [leaderboard, setLeaderboard] = useState([])

  const [fanMessage, setFanMessage] = useState('')
  const [fanMessages, setFanMessages] = useState([])
  const [messageLoading, setMessageLoading] = useState(false)

  // FETCH POLL RESULTS

  const fetchPoll = async () => {
    if (!userId) return

    try {
      const response = await fetch(
        `${API}/poll?user_id=${userId}`,
        {
          headers: getUserHeaders()
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to load poll')
      }

      setVoteCounts(data.vote_counts || {})
      setVoted(data.voted || false)
      setSelectedPlayer(data.selected_player || '')

    } catch (error) {
      console.error('Poll Error:', error)
    }
  }

  // FETCH LEADERBOARD

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(`${API}/leaderboard`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to load leaderboard')
      }

      setLeaderboard(
        (data.leaderboard || []).map(item => ({
          id: item.id,
          name: item.name || item.username,
          score: item.score,
          date: item.date
        }))
      )

    } catch (error) {
      console.error('Leaderboard Error:', error)
    }
  }

  // FETCH FAN MESSAGES

  const fetchMessages = async () => {
    try {
      const response = await fetch(`${API}/messages`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to load messages')
      }

      setFanMessages(data.messages || [])

    } catch (error) {
      console.error('Fan Messages Error:', error)
    }
  }

  // LOAD DATABASE DATA

  useEffect(() => {
    fetchPoll()
    fetchLeaderboard()
    fetchMessages()
  }, [])

  // VOTING FUNCTION

  const handleVote = async () => {
    if (!userId) {
      alert('Please login to vote!')
      return
    }

    if (!selectedPlayer) {
      alert('Please select your favourite player!')
      return
    }

    if (voted) {
      alert('You have already voted!')
      return
    }

    setVoteLoading(true)

    try {
      const response = await fetch(`${API}/vote`, {
        method: 'POST',
        headers: getUserHeaders(),
        body: JSON.stringify({
          user_id: userId,
          player_name: selectedPlayer
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Vote submission failed')
      }

      alert('Your vote has been recorded!')

      await fetchPoll()

    } catch (error) {
      alert(error.message)
      await fetchPoll()
    } finally {
      setVoteLoading(false)
    }
  }

  // START QUIZ

  const startQuiz = () => {
    setQuestionIndex(0)
    setScore(0)
    setQuizAnswer('')
    setQuizFinished(false)
    setQuizStarted(true)
  }

  // SAVE QUIZ SCORE

  const finishQuiz = async (finalScore) => {
    setQuizFinished(true)

    if (!userId) {
      alert('Please login to save your quiz score!')
      return
    }

    try {
      const response = await fetch(`${API}/leaderboard`, {
        method: 'POST',
        headers: getUserHeaders(),
        body: JSON.stringify({
          user_id: userId,
          score: finalScore
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to save quiz score')
      }

      await fetchLeaderboard()

    } catch (error) {
      alert(error.message)
    }
  }

  // NEXT QUESTION

  const handleNextQuestion = async () => {
    if (!quizAnswer) {
      alert('Please select an answer!')
      return
    }

    const correct =
      quizAnswer === questions[questionIndex].answer

    const updatedScore = correct ? score + 1 : score

    setScore(updatedScore)

    if (questionIndex === questions.length - 1) {
      await finishQuiz(updatedScore)
    } else {
      setQuestionIndex(current => current + 1)
      setQuizAnswer('')
    }
  }

  // POST FAN MESSAGE

  const handleFanMessage = async () => {
    if (!userId) {
      alert('Please login to post a message!')
      return
    }

    if (!fanMessage.trim()) {
      alert('Please write your message!')
      return
    }

    setMessageLoading(true)

    try {
      const response = await fetch(`${API}/messages`, {
        method: 'POST',
        headers: getUserHeaders(),
        body: JSON.stringify({
          user_id: userId,
          message: fanMessage.trim()
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Unable to post message')
      }

      setFanMessage('')
      await fetchMessages()

    } catch (error) {
      alert(error.message)
    } finally {
      setMessageLoading(false)
    }
  }

  // TOTAL VOTES

  const totalVotes = Object.values(voteCounts).reduce(
    (total, count) => total + count,
    0
  )

  // POPULAR PLAYER RANKING

  const popularPlayers = players
    .map(player => ({
      name: player,
      votes: voteCounts[player] || 0
    }))
    .sort((a, b) => b.votes - a.votes)

  // RANK ICON

  const getRankIcon = (index) => {
    if (index === 0) return <FontAwesomeIcon icon={faMedal} />
    if (index === 1) return <FontAwesomeIcon icon={faMedal} />
    if (index === 2) return <FontAwesomeIcon icon={faMedal} />

    return `#${index + 1}`
  }

  return (
    <div className="fan-zone-page">

      <div className="fan-zone-heading">
        <p>WELCOME TO THE COMMUNITY</p>
        <h1>IPLX11 FAN ZONE</h1>
        <span>
          Play, Vote, Compete and Celebrate Cricket!
        </span>
      </div>

      <div className="fan-zone-grid">

        <div className="fan-feature-card">
          <div className="fan-icon">
            <FontAwesomeIcon icon={faBrain} />
          </div>
          <h2>CRICKET QUIZ</h2>
          <p>Test your cricket knowledge and prove you are a true cricket fan.</p>
          <span>PLAY QUIZ BELOW</span>
        </div>

        <div className="fan-feature-card">
          <div className="fan-icon">
            <FontAwesomeIcon icon={faVoteYea} />
          </div>
          <h2>FAN POLL</h2>
          <p>Vote for your favourite cricket legend.</p>
          <span>VOTE BELOW</span>
        </div>

        <div className="fan-feature-card">
          <div className="fan-icon">
            <FontAwesomeIcon icon={faComments} />
          </div>
          <h2>FAN WALL</h2>
          <p>Share your cricket opinions with other fans.</p>
          <span>SHARE BELOW</span>
        </div>

        <div className="fan-feature-card">
          <div className="fan-icon">
            <FontAwesomeIcon icon={faTrophy} />
          </div>
          <h2>LEADERBOARD</h2>
          <p>Discover the top cricket fans and quiz champions.</p>
          <span>VIEW BELOW</span>
        </div>

      </div>

      {/* PLAYER POLL */}

      <section className="fan-section">

        <div className="fan-section-heading">
          <p>YOUR VOICE MATTERS</p>
          <h2>WHO IS YOUR FAVOURITE CRICKETER?</h2>
        </div>

        <div className="fan-poll">

          {players.map(player => (
            <label
              key={player}
              className={`fan-poll-option ${
                selectedPlayer === player ? 'selected' : ''
              }`}
            >
              <input
                type="radio"
                name="favouritePlayer"
                value={player}
                checked={selectedPlayer === player}
                onChange={e => setSelectedPlayer(e.target.value)}
                disabled={voted}
              />

              <span>{player}</span>
            </label>
          ))}

          <button
            className="fan-action-btn"
            onClick={handleVote}
            disabled={voted || voteLoading}
          >
            {voteLoading
              ? 'SUBMITTING...'
              : voted
                ? 'VOTE SUBMITTED ✓'
                : 'SUBMIT YOUR VOTE'}
          </button>

          {voted && (
            <p className="fan-success">
              <FontAwesomeIcon icon={faCheckCircle} /> Thank you! Your vote has been recorded.
            </p>
          )}

          {voted && (
            <div className="fan-results">
              <h3>
                <FontAwesomeIcon icon={faTrophy} /> VOTING RESULTS
              </h3>

              {popularPlayers.map(item => {
                const percentage = totalVotes
                  ? (item.votes / totalVotes) * 100
                  : 0

                return (
                  <div className="fan-result-item" key={item.name}>
                    <div className="fan-result-info">
                      <span>{item.name}</span>
                      <span>
                        {item.votes} votes ({percentage.toFixed(1)}%)
                      </span>
                    </div>

                    <div className="fan-progress">
                      <div
                        className="fan-progress-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                )
              })}

              <p>Total Votes: {totalVotes}</p>
            </div>
          )}

        </div>
      </section>

      {/* POPULAR PLAYERS */}

      <section className="fan-section">

        <div className="fan-section-heading">
          <p>FAN FAVOURITES</p>
          <h2>
            <FontAwesomeIcon icon={faTrophy} /> MOST POPULAR PLAYERS
          </h2>
        </div>

        <div className="fan-popular-players">

          {popularPlayers.map((player, index) => (
            <div className="fan-popular-card" key={player.name}>
              <h2>
                {getRankIcon(index)}
              </h2>

              <h3>{player.name}</h3>
              <p>{player.votes} Votes</p>
            </div>
          ))}

        </div>

      </section>

      {/* CRICKET QUIZ */}

      <section className="fan-section">

        <div className="fan-section-heading">
          <p>TEST YOUR KNOWLEDGE</p>
          <h2>CRICKET CHALLENGE</h2>
        </div>

        <div className="quick-quiz">

          {!quizStarted ? (
            <div className="quiz-start">
              <h3>
                <FontAwesomeIcon icon={faBaseballBatBall} /> Are You a True Cricket Fan?
              </h3>
              <p>Answer 5 cricket questions and earn your score.</p>

              <button
                className="fan-action-btn"
                onClick={startQuiz}
              >
                START QUIZ
              </button>
            </div>
          ) : !quizFinished ? (
            <div>

              <div className="quiz-progress-info">
                <span>
                  Question {questionIndex + 1} / {questions.length}
                </span>

                <span>Score: {score}</span>
              </div>

              <div className="quiz-progress">
                <div
                  className="quiz-progress-fill"
                  style={{
                    width: `${((questionIndex + 1) / questions.length) * 100}%`
                  }}
                />
              </div>

              <h3>{questions[questionIndex].question}</h3>

              <div className="quiz-options">

                {questions[questionIndex].options.map(answer => (
                  <button
                    key={answer}
                    className={`quiz-option ${
                      quizAnswer === answer ? 'selected' : ''
                    }`}
                    onClick={() => setQuizAnswer(answer)}
                  >
                    {answer}
                  </button>
                ))}

              </div>

              <button
                className="fan-action-btn"
                onClick={handleNextQuestion}
              >
                {questionIndex === questions.length - 1
                  ? 'FINISH QUIZ'
                  : 'NEXT QUESTION'}
              </button>

            </div>
          ) : (
            <div className="quiz-result">

              <h2>
                <FontAwesomeIcon icon={faCheckCircle} /> QUIZ COMPLETED!
              </h2>
              <h1>{score} / {questions.length}</h1>

              <p>
                {score === 5
                  ? 'Excellent! You are a Cricket Champion!'
                  : score >= 3
                    ? 'Great job! You know your cricket!'
                    : 'Good try! Keep learning cricket!'}
              </p>

              <button
                className="fan-action-btn"
                onClick={startQuiz}
              >
                PLAY AGAIN
              </button>

            </div>
          )}

        </div>
      </section>

      {/* LEADERBOARD */}

      <section className="fan-section">

        <div className="fan-section-heading">
          <p>TOP CRICKET FANS</p>
          <h2>
            <FontAwesomeIcon icon={faTrophy} /> IPLX11 LEADERBOARD
          </h2>
        </div>

        <div className="fan-leaderboard">

          {leaderboard.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Fan Name</th>
                  <th>Score</th>
                  <th>Date</th>
                </tr>
              </thead>

              <tbody>
                {leaderboard.map((user, index) => (
                  <tr key={user.id}>
                    <td>
                      {getRankIcon(index)}
                    </td>

                    <td>{user.name}</td>
                    <td>{user.score} / 5</td>
                    <td>{user.date}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-leaderboard">
              <h3>No Scores Yet!</h3>
              <p>Play the quiz to enter the leaderboard.</p>
            </div>
          )}

        </div>

      </section>

      {/* FAN WALL */}

      <section className="fan-section">

        <div className="fan-section-heading">
          <p>CONNECT WITH CRICKET FANS</p>
          <h2>
            <FontAwesomeIcon icon={faComments} /> FAN WALL
          </h2>
        </div>

        <div className="fan-wall">

          <div className="fan-wall-input">
            <textarea
              placeholder="Share your favourite cricket moment or opinion..."
              value={fanMessage}
              onChange={e => setFanMessage(e.target.value)}
              maxLength={250}
            />

            <div className="fan-wall-actions">
              <span>{fanMessage.length}/250</span>

              <button
                className="fan-action-btn"
                onClick={handleFanMessage}
                disabled={messageLoading}
              >
                {messageLoading ? 'POSTING...' : 'POST MESSAGE'}
              </button>
            </div>
          </div>

          <div className="fan-wall-messages">

            {fanMessages.length > 0 ? (
              fanMessages.map(item => (
                <div className="fan-wall-card" key={item.id}>
                  <div className="fan-wall-user">
                    <h3>
                      <FontAwesomeIcon icon={faUserCircle} /> {item.name}
                    </h3>
                    <span>{item.date}</span>
                  </div>

                  <p>{item.message}</p>
                </div>
              ))
            ) : (
              <div className="empty-leaderboard">
                <h3>No Messages Yet!</h3>
                <p>Be the first fan to share your cricket thoughts.</p>
              </div>
            )}

          </div>

        </div>
      </section>

    </div>
  )
}

export default FanZone