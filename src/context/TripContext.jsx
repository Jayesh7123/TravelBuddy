// ============================================================
// TravelBuddy AI — Global Trip State (Context + localStorage)
// ============================================================
import { createContext, useContext, useState, useEffect } from 'react'

const TripContext = createContext(null)

export function TripProvider({ children }) {
  const [trips, setTrips] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tb-trips') || '[]') } catch { return [] }
  })
  const [favorites, setFavorites] = useState(() => {
    try { return JSON.parse(localStorage.getItem('tb-favs') || '[]') } catch { return [] }
  })

  useEffect(() => { localStorage.setItem('tb-trips', JSON.stringify(trips)) }, [trips])
  useEffect(() => { localStorage.setItem('tb-favs', JSON.stringify(favorites)) }, [favorites])

  const syncServerTrips = (nextTrips, nextFavs) => {
    try {
      const base = ((typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || '').replace(/\/$/, '')
      fetch(`${base}/api/db/trips`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...(nextTrips !== undefined ? { trips: nextTrips } : {}),
          ...(nextFavs !== undefined ? { favorites: nextFavs } : {})
        })
      }).catch(() => {})
    } catch {
      // ignore offline
    }
  }

  // Merge trips and favorites with shared persistent disk database on startup
  useEffect(() => {
    try {
      const base = ((typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || '').replace(/\/$/, '')
      fetch(`${base}/api/db`)
        .then(r => (r.ok ? r.json() : null))
        .then(data => {
          if (!data?.ok) return
          const serverTrips = Array.isArray(data.trips) ? data.trips : []
          const serverFavs = Array.isArray(data.favorites) ? data.favorites : []

          let mergedTrips = serverTrips
          setTrips(prev => {
            const seen = new Set(prev.map(t => t.id))
            mergedTrips = [...prev, ...serverTrips.filter(t => !seen.has(t.id))]
            if (prev.length > serverTrips.length) {
              syncServerTrips(mergedTrips, undefined)
            }
            return mergedTrips
          })

          let mergedFavs = serverFavs
          setFavorites(prev => {
            const seen = new Set(prev.map(f => f.name))
            mergedFavs = [...prev, ...serverFavs.filter(f => !seen.has(f.name))]
            if (prev.length > serverFavs.length) {
              syncServerTrips(undefined, mergedFavs)
            }
            return mergedFavs
          })
        })
        .catch(() => {})
    } catch {
      // ignore offline
    }
  }, [])

  const saveTrip = (trip) => {
    const newTrip = { ...trip, id: Date.now(), savedAt: new Date().toISOString(), status: 'upcoming' }
    setTrips(prev => {
      const next = [newTrip, ...prev]
      syncServerTrips(next, undefined)
      return next
    })
    return newTrip
  }

  const updateTripStatus = (id, status) => {
    setTrips(prev => {
      const next = prev.map(t => t.id === id ? { ...t, status } : t)
      syncServerTrips(next, undefined)
      return next
    })
  }

  const removeTrip = (id) => {
    setTrips(prev => {
      const next = prev.filter(t => t.id !== id)
      syncServerTrips(next, undefined)
      return next
    })
  }

  const toggleFavorite = (place) => {
    setFavorites(prev => {
      const exists = prev.find(f => f.name === place.name)
      const next = exists ? prev.filter(f => f.name !== place.name) : [place, ...prev]
      syncServerTrips(undefined, next)
      return next
    })
  }

  const isFavorite = (name) => favorites.some(f => f.name === name)

  // Dashboard stats derived from real trips
  const stats = {
    tripsPlanned: trips.length,
    countriesVisited: [...new Set(trips.filter(t => t.status === 'completed').map(t => t.country))].length,
    daysExplored: trips.filter(t => t.status === 'completed').reduce((acc, t) => acc + (t.days || 0), 0),
    totalSpent: trips.filter(t => t.status === 'completed').reduce((acc, t) => acc + (t.grandTotal || 0), 0),
  }

  return (
    <TripContext.Provider value={{ trips, stats, favorites, saveTrip, updateTripStatus, removeTrip, toggleFavorite, isFavorite }}>
      {children}
    </TripContext.Provider>
  )
}

export const useTrips = () => useContext(TripContext)
