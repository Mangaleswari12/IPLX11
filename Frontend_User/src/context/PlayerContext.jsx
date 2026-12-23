import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react'

import initialPlayers from '../data/players'

const PlayerContext = createContext()

const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/players`

// REMOVE UNWANTED PLAYERS
const removeExtraPlayers = (players) => {
  return players.filter((player) => {
    const name = player.name?.trim().toLowerCase()

    return (
      name !== 'ruturaj gaikwad' &&
      name !== 'shubman gill'
    )
  })
}

// FRONTEND DATA TO BACKEND FORMAT
const toApiPlayer = (player) => {
  return {
    name: player.name,
    country: player.country || '',
    role: player.role || '',
    jersey: Number(player.jersey) || 0,
    team: player.team || '',
    image: player.image || '',
    season_stats: player.seasonStats || [],
    stats: player.stats || {}
  }
}

// BACKEND DATA TO FRONTEND FORMAT
const toFrontendPlayer = (player) => {
  return {
    ...player,
    seasonStats: player.season_stats || [],
    stats: player.stats || {}
  }
}

// ADMIN AUTH HEADERS
const getAdminHeaders = () => {
  const token = sessionStorage.getItem('iplx11-admin-token')

  if (!token) {
    throw new Error('Admin authentication required')
  }

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`
  }
}

export function PlayerProvider({ children }) {

  const [players, setPlayers] = useState(
    removeExtraPlayers(initialPlayers)
  )

  const [loading, setLoading] = useState(true)

  // GET PLAYERS FROM DATABASE
  const fetchPlayers = async () => {
    try {
      const response = await fetch(`${API_URL}/`)

      if (!response.ok) {
        throw new Error('Unable to retrieve players')
      }

      const data = await response.json()

      const formattedPlayers = removeExtraPlayers(
        (data.players || []).map(toFrontendPlayer)
      )

      setPlayers(formattedPlayers)

      localStorage.setItem(
        'heli7-players',
        JSON.stringify(formattedPlayers)
      )

    } catch (error) {
      console.error('Player Backend Error:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPlayers()
  }, [])

  // ADD PLAYER
  const addPlayer = async (newPlayer) => {
    try {
      const response = await fetch(`${API_URL}/`, {
        method: 'POST',
        headers: getAdminHeaders(),
        body: JSON.stringify(toApiPlayer(newPlayer))
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Player addition failed')
      }

      await fetchPlayers()

    } catch (error) {
      console.error('Add Player Error:', error)
      throw error
    }
  }

  // EDIT PLAYER
  const updatePlayer = async (id, updatedPlayer) => {
    try {
      const existingPlayer = players.find(
        (player) => Number(player.id) === Number(id)
      )

      if (!existingPlayer) {
        throw new Error('Player not found')
      }

      const mergedPlayer = {
        ...existingPlayer,
        ...updatedPlayer
      }

      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: getAdminHeaders(),
        body: JSON.stringify(toApiPlayer(mergedPlayer))
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Player update failed')
      }

      await fetchPlayers()

    } catch (error) {
      console.error('Update Player Error:', error)
      throw error
    }
  }

  // DELETE PLAYER
  const deletePlayer = async (id) => {
    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
        headers: getAdminHeaders()
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.detail || 'Player deletion failed')
      }

      await fetchPlayers()

    } catch (error) {
      console.error('Delete Player Error:', error)
      throw error
    }
  }

  return (
    <PlayerContext.Provider
      value={{
        players,
        loading,
        addPlayer,
        updatePlayer,
        deletePlayer
      }}
    >
      {children}
    </PlayerContext.Provider>
  )
}

export function usePlayers() {
  return useContext(PlayerContext)
}