import { useState, useMemo, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  CalendarDays, Wallet, Users, Plane, CheckCircle2, Clock, Trash2,
  MapPin, Globe, Search, BookOpen, X, Printer, ExternalLink, Sun, Moon
} from 'lucide-react'
import { useTrips } from '../context/TripContext'
import { useCurrency } from '../context/CurrencyContext'
import { useLanguage } from '../context/LanguageContext'
import { generateItinerary, WORLD_DESTINATIONS, INDIAN_CITIES } from '../data/travelData'
import { fetchLiveWeather } from '../services/weatherService'
import MainItineraryMap from '../components/map/MainItineraryMap'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import './MyTrips.css'

const STATUS_COLORS = {
  upcoming:  { class: 'badge-blue',   label: 'Upcoming' },
  completed: { class: 'badge-cyan',   label: 'Completed' },
  cancelled: { class: 'badge-violet', label: 'Cancelled' },
}

function daysUntil(dateStr) {
  if (!dateStr) return null
  const isoMatch = dateStr.match(/\d{4}-\d{2}-\d{2}/)
  const target = isoMatch ? new Date(isoMatch[0]) : new Date(dateStr)
  if (isNaN(target)) return null
  const diff = Math.ceil((target - Date.now()) / 86400000)
  return diff
}

export default function MyTrips() {
  const { trips, stats, updateTripStatus, removeTrip } = useTrips()
  const { format } = useCurrency()
  const { t } = useLanguage()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all') // all | upcoming | completed
  const [activeModalTrip, setActiveModalTrip] = useState(null)

  const filtered = useMemo(() => {
    return trips.filter(t => {
      const matchSearch = t.destination?.toLowerCase().includes(search.toLowerCase()) ||
        t.country?.toLowerCase().includes(search.toLowerCase())
      const matchFilter = filter === 'all' || t.status === filter
      return matchSearch && matchFilter
    })
  }, [trips, search, filter])

  const upcoming  = trips.filter(t => t.status === 'upcoming')
  const completed = trips.filter(t => t.status === 'completed')

  const handleComplete = (id, name) => {
    updateTripStatus(id, 'completed')
    toast.success(`${name} marked as completed!`, { icon: '✅' })
  }

  const handleDelete = (id, name) => {
    removeTrip(id)
    toast(`${name} removed`, { icon: '🗑️' })
    if (activeModalTrip?.id === id) setActiveModalTrip(null)
  }

  return (
    <div className="mytrips-page">
      {/* Summary */}
      <div className="trips-summary">
        <div className="summary-card glass">
          <Plane size={20} className="summary-icon blue" />
          <div><div className="summary-value">{trips.length}</div><div className="summary-label">Total Trips</div></div>
        </div>
        <div className="summary-card glass">
          <Clock size={20} className="summary-icon cyan" />
          <div><div className="summary-value">{upcoming.length}</div><div className="summary-label">Upcoming</div></div>
        </div>
        <div className="summary-card glass">
          <CheckCircle2 size={20} className="summary-icon violet" />
          <div><div className="summary-value">{completed.length}</div><div className="summary-label">Completed</div></div>
        </div>
        <div className="summary-card glass">
          <Globe size={20} className="summary-icon blue" />
          <div><div className="summary-value">{stats.countriesVisited}</div><div className="summary-label">Countries</div></div>
        </div>
      </div>

      {/* Search + Filter */}
      {trips.length > 0 && (
        <div className="trips-controls glass">
          <div className="trips-search-wrap">
            <Search size={15} />
            <input
              className="trips-search-input"
              placeholder="Search trips, countries…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="trips-filter-tabs">
            {[['all', t('all') || 'All'],['upcoming', t('upcoming')],['completed', t('completed')]].map(([v,l]) => (
              <button
                key={v}
                className={`filter-tab ${filter === v ? 'active' : ''}`}
                onClick={() => setFilter(v)}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {trips.length === 0 && (
        <div className="trips-empty-state glass">
          <Plane size={48} style={{ opacity: 0.2 }} />
          <h3>No trips yet</h3>
          <p>Plan your first trip and it will appear here.</p>
          <Link to="/plan" className="btn btn-primary"><Plane size={14} /> Plan a Trip</Link>
        </div>
      )}

      {/* Results */}
      {trips.length > 0 && filtered.length === 0 && (
        <div className="trips-empty-state glass">
          <Search size={36} style={{ opacity: 0.2 }} />
          <h3>No matches</h3>
          <p>Try a different search or filter.</p>
        </div>
      )}

      {filtered.length > 0 && (
        <div className="trips-grid">
          {filtered.map(trip => (
            <TripCard
              key={trip.id}
              trip={trip}
              format={format}
              onComplete={() => handleComplete(trip.id, trip.destination)}
              onDelete={() => handleDelete(trip.id, trip.destination)}
              onViewItinerary={() => setActiveModalTrip(trip)}
            />
          ))}
        </div>
      )}

      {/* View Full Itinerary Modal */}
      {activeModalTrip && (
        <TripItineraryModal
          trip={activeModalTrip}
          format={format}
          onClose={() => setActiveModalTrip(null)}
        />
      )}
    </div>
  )
}

function TripCard({ trip, format, onComplete, onDelete, onViewItinerary }) {
  const status = STATUS_COLORS[trip.status] || STATUS_COLORS.upcoming
  const countdown = trip.status === 'upcoming' ? daysUntil(trip.dates) : null

  return (
    <div className="trip-full-card glass">
      <div className="trip-full-img-wrap">
        <img
          src={`https://picsum.photos/seed/${encodeURIComponent(trip.destination)}/400/220`}
          alt={trip.destination}
          className="trip-full-img"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=400&q=80' }}
        />
        <div className="trip-full-overlay" />
        <span className={`trip-full-status badge ${status.class}`}>{status.label}</span>
        {countdown !== null && countdown >= 0 && (
          <span className="trip-countdown">
            {countdown === 0 ? '🛫 Today!' : `🗓️ In ${countdown} day${countdown > 1 ? 's' : ''}`}
          </span>
        )}
      </div>
      <div className="trip-full-body">
        <h3 className="trip-full-name">{trip.destination}</h3>
        <div className="trip-full-country"><MapPin size={12} /> {trip.country}</div>
        <div className="trip-full-meta">
          <div className="trip-meta-item"><CalendarDays size={13} /><span>{trip.dates || `${trip.days} days`}</span></div>
          <div className="trip-meta-item"><Wallet size={13} /><span>{format(trip.grandTotal || 0)}</span></div>
          <div className="trip-meta-item"><Users size={13} /><span>{trip.travelers} travellers</span></div>
          <div className="trip-meta-item"><Plane size={13} /><span>{trip.days} days</span></div>
        </div>
        {trip.flightClass && <div className="trip-flight-class">✈️ {trip.flightClass}</div>}

        <div className="trip-full-actions">
          <button className="btn btn-primary trip-view-btn" onClick={onViewItinerary}>
            <BookOpen size={13} /> View Itinerary
          </button>
          {trip.status === 'upcoming' && onComplete && (
            <button className="btn btn-ghost trip-complete-btn" onClick={onComplete} title="Mark as Completed">
              <CheckCircle2 size={13} />
            </button>
          )}
          <button className="btn btn-ghost trip-delete-btn" onClick={onDelete} title="Remove trip">
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}

function TripItineraryModal({ trip, format, onClose }) {
  const [weather, setWeather] = useState(null)
  const place = trip.place || {}
  const countryData = WORLD_DESTINATIONS[trip.country] || {}

  // Ensure itinerary exists or generate it
  const itinerary = useMemo(() => {
    if (trip.itinerary && Array.isArray(trip.itinerary)) return trip.itinerary
    return generateItinerary(trip.country, place.name ? place : { name: trip.destination }, trip.days || 5)
  }, [trip, place])

  useEffect(() => {
    if (place.lat && place.lon) {
      fetchLiveWeather(place.lat, place.lon).then(setWeather)
    }
  }, [place])

  useEffect(() => {
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [onClose])

  return createPortal(
    <div className="itin-modal-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="itin-modal-box glass" onClick={e => e.stopPropagation()}>
        {/* Modal Top */}
        <div className="itin-modal-top">
          <div>
            <div className="badge badge-cyan" style={{ marginBottom: 6 }}>
              {countryData.flag || '🌍'} {trip.country}
            </div>
            <h2>{trip.destination} Itinerary</h2>
            <div className="itin-modal-meta">
              <span><CalendarDays size={12} /> {trip.dates || `${trip.days} days`}</span>
              <span><Users size={12} /> {trip.travelers} travellers</span>
              <span><Wallet size={12} /> {format(trip.grandTotal || 0)} Total</span>
              {weather && (
                <span className="badge badge-blue">
                  {weather.icon} {weather.tempC}°C {weather.condition}
                </span>
              )}
            </div>
          </div>
          <div className="itin-modal-actions">
            <button className="btn btn-ghost" onClick={() => window.print()} title="Print or Save PDF">
              <Printer size={14} /> Print / PDF
            </button>
            <button className="btn-icon" onClick={onClose}>
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Interactive Connected Route Map */}
        {place.lat && place.lon && (
          <div style={{ marginBottom: 20 }}>
            <MainItineraryMap
              fromCity={INDIAN_CITIES[0]}
              destinationPlace={place}
              country={trip.country}
              itinerary={itinerary}
            />
          </div>
        )}

        {/* Days List */}
        <div className="itin-modal-days">
          {itinerary.map(day => (
            <div key={day.day} className="itin-modal-day-card glass">
              <div className="day-card-header">
                <strong>Day {day.day}: {day.date}</strong>
                <span className="day-cost">~${day.estimatedCost}/person</span>
              </div>
              <div className="day-segments">
                <div className="day-segment">
                  <span className="seg-label morning"><Sun size={12} /> Morning</span>
                  <div className="seg-act">{day.morning?.activity}</div>
                  <div className="seg-notes">{day.morning?.notes}</div>
                </div>
                <div className="day-segment">
                  <span className="seg-label afternoon"><MapPin size={12} /> Afternoon</span>
                  <div className="seg-act">{day.afternoon?.activity}</div>
                  <div className="seg-notes">{day.afternoon?.notes}</div>
                </div>
                <div className="day-segment">
                  <span className="seg-label evening"><Moon size={12} /> Evening</span>
                  <div className="seg-act">{day.evening?.activity}</div>
                  <div className="seg-notes">{day.evening?.notes}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Booking links */}
        <div className="itin-modal-footer">
          <a
            href={`https://www.booking.com/searchresults.html?ss=${encodeURIComponent(trip.destination)}`}
            target="_blank" rel="noopener noreferrer" className="btn btn-ghost"
          >
            <ExternalLink size={12} /> 🏨 Hotels
          </a>
          <a
            href={`https://www.tripadvisor.com/Search?q=${encodeURIComponent(trip.destination)}`}
            target="_blank" rel="noopener noreferrer" className="btn btn-ghost"
          >
            <ExternalLink size={12} /> 🍽️ Restaurants
          </a>
          <a
            href={`https://www.google.com/maps/search/${encodeURIComponent(trip.destination)}`}
            target="_blank" rel="noopener noreferrer" className="btn btn-ghost"
          >
            <ExternalLink size={12} /> 🗺️ Google Maps
          </a>
        </div>
      </div>
    </div>,
    document.body
  )
}
