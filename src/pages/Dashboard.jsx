import {
  Plane, MapPin, CalendarDays, Wallet, Sparkles, ArrowRight, Globe
} from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { useTrips } from '../context/TripContext'
import { useAuth } from '../context/AuthContext'
import { useCurrency } from '../context/CurrencyContext'
import { useLanguage } from '../context/LanguageContext'
import { getAllPlaces } from '../data/travelData'
import { WEATHER_DATA } from '../data/destinations'
import DestinationCard from '../components/ui/DestinationCard'
import toast from 'react-hot-toast'
import './Dashboard.css'

function getGreeting(t) {
  const h = new Date().getHours()
  if (h < 12) return t('goodMorning')
  if (h < 17) return t('goodAfternoon')
  return t('goodEvening')
}

export default function Dashboard() {
  const { trips, stats, toggleFavorite, isFavorite } = useTrips()
  const { user } = useAuth()
  const { format } = useCurrency()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const firstName = user?.name?.split(' ')[0] || 'Traveller'

  const upcoming = trips.filter(t => t.status === 'upcoming').slice(0, 3)
  const allPlaces = getAllPlaces()
  const popular = allPlaces.slice(0, 4)
  const recommended = allPlaces.slice(8, 12)
  const hasTrips = trips.length > 0

  return (
    <div className="dashboard">
      {/* Welcome */}
      <div className="welcome-card glass">
        <div className="welcome-left">
          <div className="welcome-tag badge badge-blue">
            <Sparkles size={11} /> {getGreeting(t)}
          </div>
          <h1 className="welcome-heading">
            Hello, <span className="gradient-text">{firstName}</span>! ✈️
          </h1>
          <p className="welcome-sub">
            {hasTrips
              ? `You have ${trips.length} trip${trips.length > 1 ? 's' : ''} planned. Keep exploring!`
              : 'Your next adventure awaits. Plan your first trip with AI assistance.'}
          </p>
          <div className="welcome-actions">
            <Link to="/plan" className="btn btn-primary"><Plane size={15} /> {t('planTrip')}</Link>
            <Link to="/recommendations" className="btn btn-ghost"><Sparkles size={15} /> {t('getRecommendations')}</Link>
          </div>
        </div>
        <div className="welcome-visual">
          <div className="globe-ring" />
          <div className="globe-ring ring2" />
          <div className="globe-center"><MapPin size={28} className="globe-pin" /></div>
        </div>
      </div>

      {/* Stats — only when trips exist */}
      {hasTrips && (
        <div className="stats-row">
          <div className="stat-card glass stat-blue">
            <div className="stat-icon-wrap"><Plane size={18} /></div>
            <div className="stat-info">
              <div className="stat-value">{stats.tripsPlanned}</div>
              <div className="stat-label">Trips Planned</div>
              <div className="stat-sub">all time</div>
            </div>
          </div>
          <div className="stat-card glass stat-cyan">
            <div className="stat-icon-wrap"><Globe size={18} /></div>
            <div className="stat-info">
              <div className="stat-value">{stats.countriesVisited}</div>
              <div className="stat-label">Countries Visited</div>
              <div className="stat-sub">completed trips</div>
            </div>
          </div>
          <div className="stat-card glass stat-violet">
            <div className="stat-icon-wrap"><CalendarDays size={18} /></div>
            <div className="stat-info">
              <div className="stat-value">{stats.daysExplored}</div>
              <div className="stat-label">Days Explored</div>
              <div className="stat-sub">on the road</div>
            </div>
          </div>
          <div className="stat-card glass stat-blue">
            <div className="stat-icon-wrap"><Wallet size={18} /></div>
            <div className="stat-info">
              <div className="stat-value">{format(stats.totalSpent)}</div>
              <div className="stat-label">Total Spent</div>
              <div className="stat-sub">on travel</div>
            </div>
          </div>
        </div>
      )}

      {/* Empty state CTA */}
      {!hasTrips && (
        <div className="empty-state-card glass">
          <div className="empty-state-icon"><Globe size={40} /></div>
          <div className="empty-state-text">
            <h3>Start Your Journey</h3>
            <p>Plan your first trip and your stats will appear here automatically.</p>
          </div>
          <div className="empty-state-actions">
            <Link to="/plan" className="btn btn-primary"><Plane size={15} /> Plan First Trip</Link>
            <Link to="/recommendations" className="btn btn-ghost"><Sparkles size={15} /> Get Recommendations</Link>
          </div>
        </div>
      )}

      {/* Main grid */}
      <div className="dashboard-grid">
        {/* Popular destinations */}
        <section className="full-width">
          <div className="section-header">
            <h2 className="section-title">🌍 Popular Destinations</h2>
            <Link to="/explore" className="section-link">View all <ArrowRight size={13} style={{ display:'inline', verticalAlign:'middle' }} /></Link>
          </div>
          <div className="dest-grid">
            {popular.map(dest => (
              <DestinationCard
                key={dest.name}
                dest={{
                  ...dest,
                  id: dest.name,
                  name: dest.name,
                  country: dest.country || dest.type,
                  category: dest.type,
                  budget: `${format(dest.avgCostPerDay)}/day`,
                  rating: 4.7,
                  image: `https://picsum.photos/seed/${encodeURIComponent(dest.name)}/600/400`,
                  liked: isFavorite(dest.name),
                }}
                onToggleFavorite={() => toggleFavorite(dest)}
                onView={() => navigate('/plan', { state: { preCountry: dest.country, prePlace: dest.name } })}
              />
            ))}
          </div>
        </section>

        {/* Left column */}
        <div className="dashboard-left">
          <section>
            <div className="section-header">
              <h2 className="section-title">🧳 Upcoming Trips</h2>
              <Link to="/trips" className="section-link">All trips</Link>
            </div>
            {upcoming.length > 0 ? (
              <div className="trips-list">
                {upcoming.map(trip => (
                  <div key={trip.id} className="trip-card glass">
                    <img
                      src={`https://picsum.photos/seed/${encodeURIComponent(trip.destination)}/200/120`}
                      alt={trip.destination}
                      className="trip-img"
                      onError={e => { e.target.src = 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=200&q=80' }}
                    />
                    <div className="trip-details">
                      <div className="trip-name">{trip.destination}</div>
                      <div className="trip-meta">
                        <span><CalendarDays size={12} /> {trip.dates || `${trip.days} days`}</span>
                        <span><Wallet size={12} /> {format(trip.grandTotal || 0)}</span>
                      </div>
                    </div>
                    <span className="trip-status badge badge-blue">upcoming</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="trips-empty-mini glass">
                <Plane size={24} style={{ opacity: 0.3 }} />
                <p>No upcoming trips yet. <Link to="/plan">Plan one →</Link></p>
              </div>
            )}
          </section>

          {/* Weather */}
          <section>
            <div className="section-header">
              <h2 className="section-title">🌤️ Travel Weather</h2>
            </div>
            <div className="weather-row">
              {WEATHER_DATA.map(w => (
                <div key={w.city} className="weather-card glass">
                  <div className="weather-icon">{w.icon}</div>
                  <div className="weather-info">
                    <div className="weather-city">{w.city}</div>
                    <div className="weather-temp">{w.temp}</div>
                    <div className="weather-cond">{w.condition}</div>
                  </div>
                  <div className="weather-extra">
                    <span>💧 {w.humidity}</span>
                    <span>💨 {w.wind}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right column */}
        <div className="dashboard-right">
          <section>
            <div className="ai-shortcut-card glass gradient-border">
              <div className="ai-shortcut-icon"><Sparkles size={22} /></div>
              <div className="ai-shortcut-content">
                <h3>AI Travel Assistant</h3>
                <p>Ask anything about your next trip.</p>
              </div>
              <Link to="/assistant" className="btn btn-primary">Chat Now</Link>
            </div>
          </section>
          <section>
            <div className="ai-shortcut-card glass" style={{ background: 'rgba(139,92,246,0.08)', borderColor: 'rgba(139,92,246,0.2)' }}>
              <div className="ai-shortcut-icon" style={{ background: 'rgba(139,92,246,0.15)', color: '#8B5CF6' }}>
                <Sparkles size={22} />
              </div>
              <div className="ai-shortcut-content">
                <h3>Recommendations</h3>
                <p>Get picks based on your interests.</p>
              </div>
              <Link to="/recommendations" className="btn btn-ghost">Start Quiz</Link>
            </div>
          </section>
          <section>
            <div className="section-header">
              <h2 className="section-title">🌐 Explore Countries</h2>
              <Link to="/explore" className="section-link">All</Link>
            </div>
            <div className="country-quick-grid glass">
              {['🇯🇵 Japan','🇹🇭 Thailand','🇮🇹 Italy','🇫🇷 France','🇬🇷 Greece','🇲🇻 Maldives'].map(c => (
                <Link key={c} to="/explore" className="country-quick-pill">{c}</Link>
              ))}
            </div>
          </section>
        </div>

        {/* Recommended */}
        <section className="full-width">
          <div className="section-header">
            <h2 className="section-title">✨ Recommended for You</h2>
            <Link to="/explore" className="section-link">Explore more</Link>
          </div>
          <div className="dest-grid">
            {recommended.map(dest => (
              <DestinationCard
                key={dest.name}
                dest={{
                  ...dest,
                  id: dest.name,
                  name: dest.name,
                  country: dest.country || dest.type,
                  category: dest.type,
                  budget: `${format(dest.avgCostPerDay)}/day`,
                  rating: 4.8,
                  image: `https://picsum.photos/seed/${encodeURIComponent(dest.name + 'rec')}/600/400`,
                  liked: isFavorite(dest.name),
                }}
                onToggleFavorite={() => toggleFavorite(dest)}
                onView={() => navigate('/plan', { state: { preCountry: dest.country, prePlace: dest.name } })}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
