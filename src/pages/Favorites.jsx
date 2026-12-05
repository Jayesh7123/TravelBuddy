import { Heart, MapPin, Trash2, Plane, ExternalLink } from 'lucide-react'
import { useTrips } from '../context/TripContext'
import { useCurrency } from '../context/CurrencyContext'
import { useLanguage } from '../context/LanguageContext'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import './Favorites.css'

export default function Favorites() {
  const { favorites, toggleFavorite } = useTrips()
  const { format } = useCurrency()
  const { t } = useLanguage()

  const remove = (place) => {
    toggleFavorite(place)
    toast('Removed from favorites', { icon: '💔' })
  }

  return (
    <div className="favorites-page">
      <div className="favorites-header glass">
        <div className="fav-header-icon">
          <Heart size={22} fill="currentColor" />
        </div>
        <div>
          <h2>{t('yourFavorites')}</h2>
          <p>{favorites.length} saved destination{favorites.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {favorites.length === 0 ? (
        <div className="fav-empty glass">
          <Heart size={48} style={{ opacity: 0.2 }} />
          <h3>No favorites yet</h3>
          <p>Explore destinations and tap the heart icon to save your favorites here.</p>
          <Link to="/explore" className="btn btn-primary">
            <MapPin size={14} /> Explore Destinations
          </Link>
        </div>
      ) : (
        <div className="fav-grid">
          {favorites.map(dest => (
            <div key={dest.name} className="fav-card glass">
              <div className="fav-img-wrap">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="fav-img"
                  onError={e => { e.target.src = 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=400&q=80' }}
                />
                <div className="fav-overlay" />
                <button className="fav-remove" onClick={() => remove(dest)} title="Remove">
                  <Trash2 size={13} />
                </button>
              </div>
              <div className="fav-body">
                <h3 className="fav-name">{dest.name}</h3>
                <div className="fav-country">
                  <MapPin size={12} /> {dest.country || dest.type}
                </div>
                <div className="fav-meta">
                  <span className="fav-budget">{format(dest.avgCostPerDay)}/day</span>
                  <span className="fav-type badge badge-cyan">{dest.type}</span>
                </div>
                {dest.desc && (
                  <p className="fav-desc">{dest.desc}</p>
                )}
                <div className="fav-actions">
                  <Link
                    to="/plan"
                    state={{ preCountry: dest.country, prePlace: dest.name }}
                    className="btn btn-primary fav-plan-btn"
                  >
                    <Plane size={13} /> {t('planTrip')}
                  </Link>
                  {dest.bookingUrl && (
                    <a
                      href={dest.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-ghost fav-book-btn"
                    >
                      <ExternalLink size={13} /> Book
                    </a>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
