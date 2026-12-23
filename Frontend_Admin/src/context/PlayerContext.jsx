import { createContext, useContext, useEffect, useState } from 'react'
import initialPlayers from '../data/players'

const PlayerContext = createContext()

const API_URL = `${import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'}/players/`

const getHeaders = (requireAdmin = false) => {
  const token = sessionStorage.getItem('iplx11-admin-token')

  if (requireAdmin && !token) {
    throw new Error('Admin session expired. Please login again.')
  }

  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {})
  }
}

const getErrorMessage = async (response) => {
  try {
    const data = await response.json()
    return data.detail || data.message || 'Something went wrong'
  } catch {
    return 'Something went wrong'
  }
}

const normalizePlayer = (player) => {
  const initialPlayer = initialPlayers.find(
    (item) => Number(item.id) === Number(player.id)
  )

  return {
    ...initialPlayer,
    ...player,
    seasonStats:
      player.season_stats ??
      player.seasonStats ??
      initialPlayer?.seasonStats ??
      [],
    stats: player.stats ?? initialPlayer?.stats ?? {},
    jersey: Number(player.jersey)
  }
}

export function PlayerProvider({ children }) {
  const [players, setPlayers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // GET PLAYERS
  const fetchPlayers = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await fetch(API_URL, {
        method: 'GET',
        headers: getHeaders()
      })

      if (!response.ok) {
        throw new Error(await getErrorMessage(response))
      }

      const data = await response.json()

      const databasePlayers = Array.isArray(data)
        ? data
        : data.players || []

      setPlayers(databasePlayers.map(normalizePlayer))
    } catch (err) {
      setError(err.message)
      console.error('Players Loading Error:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchPlayers()
  }, [])

  // ADD PLAYER
  const addPlayer = async (newPlayer) => {
    const payload = {
      name: newPlayer.name,
      country: newPlayer.country,
      role: newPlayer.role,
      jersey: Number(newPlayer.jersey),
      team: newPlayer.team,
      image: newPlayer.image || '',
      season_stats: newPlayer.seasonStats ?? null,
      stats: newPlayer.stats ?? null
    }

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: getHeaders(true),
      body: JSON.stringify(payload)
    })

    if (!response.ok) {
      throw new Error(await getErrorMessage(response))
    }

    await fetchPlayers()
  }

  // UPDATE PLAYER
  const updatePlayer = async (id, updatedPlayer) => {
    const existingPlayer = players.find(
      (player) => Number(player.id) === Number(id)
    )

    const payload = {
      name: updatedPlayer.name,
      country: updatedPlayer.country,
      role: updatedPlayer.role,
      jersey: Number(updatedPlayer.jersey),
      team: updatedPlayer.team,
      image: updatedPlayer.image || '',
      season_stats:
        updatedPlayer.seasonStats ??
        existingPlayer?.seasonStats ??
        null,
      stats:
        updatedPlayer.stats ??
        existingPlayer?.stats ??
        null
    }

    const response = await fetch(`${API_URL}${id}`, {
      method: 'PUT',
      headers: getHeaders(true),
      body: JSON.stringify(payload)
    })

    if (!response.ok) {
      throw new Error(await getErrorMessage(response))
    }

    await fetchPlayers()
  }

  // DELETE PLAYER
  const deletePlayer = async (id) => {
    const response = await fetch(`${API_URL}${id}`, {
      method: 'DELETE',
      headers: getHeaders(true)
    })

    if (!response.ok) {
      throw new Error(await getErrorMessage(response))
    }

    setPlayers((currentPlayers) =>
      currentPlayers.filter(
        (player) => Number(player.id) !== Number(id)
      )
    )
  }

  return (
    <PlayerContext.Provider
      value={{
        players,
        loading,
        error,
        fetchPlayers,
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