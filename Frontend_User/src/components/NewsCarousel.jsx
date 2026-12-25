import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import {
  faTrophy,
  faUsers,
  faArrowRight,
  faChevronLeft,
  faChevronRight,
  faChartLine
} from '@fortawesome/free-solid-svg-icons'

const newsItems = [
  {
    id: 1,
    category: 'IPL 2027',
    title: 'THE NEXT CHAPTER OF IPL BEGINS',
    description: 'Stay updated with the upcoming IPL season, auction developments and team preparations.',
    icon: faTrophy,
    link: '/ipl-2027',
    button: 'Explore IPL 2027'
  },
  {
    id: 2,
    category: 'TEAM UPDATES',
    title: 'EVERY TEAM. EVERY MOVE.',
    description: 'Explore team squads, player retentions, trades and important franchise updates.',
    icon: faUsers,
    link: '/teams',
    button: 'Explore Teams'
  },
  {
    id: 3,
    category: 'PLAYER RECORDS',
    title: 'NUMBERS BEHIND THE GAME',
    description: 'Discover player performances, career statistics and memorable IPL records.',
    icon: faChartLine,
    link: '/players',
    button: 'Explore Players'
  }
]

function NewsCarousel() {
  const [activeIndex, setActiveIndex] = useState(0)

  const nextSlide = () => {
    setActiveIndex(prev => (prev + 1) % newsItems.length)
  }

  const previousSlide = () => {
    setActiveIndex(prev =>
      (prev - 1 + newsItems.length) % newsItems.length
    )
  }

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveIndex(prev => (prev + 1) % newsItems.length)
    }, 4000)

    return () => clearInterval(interval)
  }, [])

  return (
    <section className="iplx-news-section">

      <div className="iplx-news-heading">
        <div>
          <span>WHAT'S HAPPENING IN IPL</span>
          <h2>Latest <strong>Updates</strong></h2>
          <p>Stay connected with everything happening in IPL.</p>
        </div>
      </div>

      <div className="iplx-news-carousel">

        {/* SLIDING TRACK */}
        <div className="iplx-news-slide-viewport">

          <div
            className="iplx-news-track"
            style={{
              transform: `translateX(-${activeIndex * 33.333333}%)`
            }}
          >

            {newsItems.map(item => (

              <div className="iplx-news-content" key={item.id}>

                <div className="iplx-news-text">

                  <span className="iplx-news-category">
                    {item.category}
                  </span>

                  <h2>{item.title}</h2>

                  <p>{item.description}</p>

                  <Link
                    to={item.link}
                    className="iplx-news-button"
                  >
                    {item.button}
                    <FontAwesomeIcon icon={faArrowRight} />
                  </Link>

                </div>

                <div className="iplx-news-visual">

                  <div className="iplx-news-circle">
                    <FontAwesomeIcon icon={item.icon} />
                  </div>

                  <span className="iplx-news-watermark">
                    IPLX11
                  </span>

                </div>

              </div>

            ))}

          </div>

        </div>

        {/* CONTROLS */}
        <div className="iplx-news-controls">

          <div className="iplx-news-dots">
            {newsItems.map((item, index) => (
              <button
                key={item.id}
                className={activeIndex === index ? 'active' : ''}
                onClick={() => setActiveIndex(index)}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          <div className="iplx-news-arrows">

            <button
              onClick={previousSlide}
              aria-label="Previous news"
            >
              <FontAwesomeIcon icon={faChevronLeft} />
            </button>

            <button
              onClick={nextSlide}
              aria-label="Next news"
            >
              <FontAwesomeIcon icon={faChevronRight} />
            </button>

          </div>

        </div>

      </div>

    </section>
  )
}

export default NewsCarousel