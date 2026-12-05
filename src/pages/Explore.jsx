import { useState, useMemo, useEffect } from 'react'
import { Search, Compass, Heart, MapPin, ExternalLink, Sparkles } from 'lucide-react'
import { getAllPlaces, WORLD_DESTINATIONS } from '../data/travelData'
import { useTrips } from '../context/TripContext'
import { useCurrency } from '../context/CurrencyContext'
import { useLanguage } from '../context/LanguageContext'
import { useNavigate, useLocation } from 'react-router-dom'
import { semanticSearchPlaces } from '../services/nlpService'
import VoiceInputButton from '../components/nlp/VoiceInputButton'
import ReviewSentimentModal from '../components/nlp/ReviewSentimentModal'
import toast from 'react-hot-toast'
import './Explore.css'

const CATEGORIES = ['All','City','Beach','Culture','History','Nature','Island','Adventure','Luxury','Hidden Gem','Diving','Trekking','Scenic','Food','Coastal']
const SORT_OPTIONS = ['Most Popular','Lowest Budget','Highest Budget','Name A-Z']
const COUNTRY_LIST = ['All', ...Object.keys(WORLD_DESTINATIONS).sort()]

const SUGGESTED_SEARCHES = [
  '🏝️ Quiet secluded beaches',
  '🏔️ Snowy mountains for trekking',
  '🏛️ Historic cultural temples',
  '🍜 Street food & bustling night markets',
  '💸 Budget-friendly under $60',
  '💖 Romantic couple spots'
]
const PAGE_SIZE = 24

export default function Explore() {
  const location = useLocation()
  const [search, setSearch]     = useState(() => location.state?.initialSearch || '')
  const [category, setCategory] = useState('All')
  const [country, setCountry]   = useState('All')
  const [sort, setSort]         = useState('Most Popular')
  const [sentimentPlace, setSentimentPlace] = useState(null)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)

  useEffect(() => {
    setVisibleCount(PAGE_SIZE)
  }, [search, category, country, sort])

  useEffect(() => {
    if (location.state?.initialSearch !== undefined) {
      setSearch(location.state.initialSearch)
    }
  }, [location.state])

  const { toggleFavorite, isFavorite } = useTrips()
  const { format } = useCurrency()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const allPlaces = useMemo(() => getAllPlaces(), [])

  // NLP Semantic Search and filtering
  const filtered = useMemo(() => {
    let places = search.trim()
      ? semanticSearchPlaces(allPlaces, search)
      : allPlaces

    return places
      .filter(d => {
        const matchCat = category === 'All' || d.type === category
        const matchCountry = country === 'All' || d.country === country
        return matchCat && matchCountry
      })
      .sort((a, b) => {
        if (search.trim() && a._nlpScore !== undefined && b._nlpScore !== undefined) {
          return b._nlpScore - a._nlpScore
        }
        if (sort === 'Name A-Z')       return a.name.localeCompare(b.name)
        if (sort === 'Lowest Budget')  return a.avgCostPerDay - b.avgCostPerDay
        if (sort === 'Highest Budget') return b.avgCostPerDay - a.avgCostPerDay
        return 0
      })
  }, [allPlaces, search, category, country, sort])

  const handleFav = (place, e) => {
    e.stopPropagation()
    const wasLiked = isFavorite(place.name)
    toggleFavorite(place)
    toast(wasLiked ? 'Removed from favorites' : 'Added to favorites!', { icon: wasLiked ? '💔' : '❤️' })
  }

  return (
    <div className="explore-page">
      {/* Hero */}
      <div className="explore-hero glass">
        <div className="explore-hero-content">
          <div className="badge badge-cyan" style={{ marginBottom: 10 }}>
            <Compass size={11} /> {allPlaces.length}+ Destinations
          </div>
          <h1>{t('exploreWorld')}</h1>
          <p>{Object.keys(WORLD_DESTINATIONS).length} countries · {allPlaces.length} curated places · Instant Smart Discovery</p>

          <div className="explore-search-bar">
            <Search size={16} className="explore-search-icon" />
            <input
              className="explore-search-input"
              placeholder="Search by place, vibe, budget (e.g. 'beaches under $70', 'mountains without crowds')..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            <VoiceInputButton onTranscript={text => setSearch(text)} />
          </div>

          {/* Quick search pills */}
          <div className="explore-nlp-pills">
            <span className="nlp-pills-label">Popular Searches:</span>
            {SUGGESTED_SEARCHES.map((pill, i) => (
              <button
                key={i}
                type="button"
                className="explore-nlp-pill"
                onClick={() => setSearch(pill.replace(/^[^\s]+\s*/, ''))}
              >
                {pill}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="explore-filters">
        <div className="explore-filter-row">
          <div className="category-tabs">
            {CATEGORIES.map(cat => (
              <button key={cat} className={`category-tab ${category === cat ? 'active' : ''}`} onClick={() => setCategory(cat)}>
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="explore-filter-controls">
          <select className="sort-select" value={country} onChange={e => setCountry(e.target.value)}>
            {COUNTRY_LIST.map(c => (
              <option key={c} value={c}>
                {c === 'All' ? '🌍 All Countries' : `${WORLD_DESTINATIONS[c]?.flag || ''} ${c}`}
              </option>
            ))}
          </select>
          <select className="sort-select" value={sort} onChange={e => setSort(e.target.value)}>
            {SORT_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      </div>

      {/* Results info */}
      <div className="explore-results-info">
        <span className="results-count">
          {filtered.length} destination{filtered.length !== 1 ? 's' : ''} found
          {search && <span className="nlp-results-active-tag"> · Smart Search Active</span>}
        </span>
        {(search || category !== 'All' || country !== 'All') && (
          <button className="btn btn-ghost" style={{ padding: '4px 12px', fontSize: '12px' }}
            onClick={() => { setSearch(''); setCategory('All'); setCountry('All') }}>
            Clear filters
          </button>
        )}
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <>
          <div className="explore-grid">
            {filtered.slice(0, visibleCount).map(dest => (
              <ExploreCard
                key={`${dest.country}-${dest.name}`}
                dest={dest}
                fav={isFavorite(dest.name)}
                onFav={e => handleFav(dest, e)}
                onReview={() => setSentimentPlace(dest)}
                format={format}
                t={t}
                navigate={navigate}
              />
            ))}
          </div>
          {filtered.length > visibleCount && (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => setVisibleCount(v => v + PAGE_SIZE)}
              >
                Show More Destinations ({filtered.length - visibleCount} remaining)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="explore-empty glass">
          <Compass size={40} style={{ opacity: 0.3 }} />
          <h3>No destinations found</h3>
          <p>Try a different search term or vibe filter.</p>
          <button className="btn btn-ghost" onClick={() => { setSearch(''); setCategory('All'); setCountry('All') }}>
            Clear filters
          </button>
        </div>
      )}

      {/* Aspect-Based Sentiment Analysis Modal */}
      {sentimentPlace && (
        <ReviewSentimentModal
          placeName={sentimentPlace.name}
          country={sentimentPlace.country}
          onClose={() => setSentimentPlace(null)}
        />
      )}
    </div>
  )
}

function ExploreCard({ dest, fav, onFav, onReview, format, t, navigate }) {
  const countryData = WORLD_DESTINATIONS[dest.country]
  return (
    <div className="explore-card glass">
      <div className="explore-card-img-wrap">
        <img
          src={`https://picsum.photos/seed/${encodeURIComponent(dest.name)}/600/400`}
          alt={dest.name}
          className="explore-card-img"
          loading="lazy"
          onError={e => { e.target.src = dest.image || 'https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=600&q=80' }}
        />
        <div className="explore-card-overlay" />
        <button className={`explore-fav-btn ${fav ? 'active' : ''}`} onClick={onFav}>
          <Heart size={14} fill={fav ? 'currentColor' : 'none'} />
        </button>
        <span className="explore-type-badge badge badge-cyan">{dest.type}</span>
        {countryData?.flag && <span className="explore-flag">{countryData.flag}</span>}
      </div>
      <div className="explore-card-body">
        <div className="explore-card-top">
          <div>
            <h3 className="explore-card-name">{dest.name}</h3>
            <div className="explore-card-country"><MapPin size={11} /> {dest.country}</div>
          </div>
          <div className="explore-card-cost"><span>{format(dest.avgCostPerDay)}/day</span></div>
        </div>

        {/* NLP Matched Highlight Tag */}
        {dest._matchReasons && dest._matchReasons.length > 0 && (
          <div className="nlp-matched-pill">
            <Sparkles size={11} />
            <span>{dest._matchReasons[0]}</span>
          </div>
        )}

        <p className="explore-card-desc">{dest.desc}</p>
        <div className="explore-card-actions">
          <button
            className="btn btn-primary explore-plan-btn"
            onClick={() => navigate('/plan', { state: { preCountry: dest.country, prePlace: dest.name } })}
          >
            {t('planTrip')}
          </button>
          <button
            className="btn btn-ghost explore-review-btn"
            onClick={(e) => { e.stopPropagation(); onReview() }}
            title="Verified Traveler Reviews & Highlights"
          >
            <Sparkles size={13} color="#35D6E8" />
            <span>Reviews</span>
          </button>
          <a href={dest.mapsUrl} target="_blank" rel="noopener noreferrer" className="btn btn-ghost explore-map-btn">
            <ExternalLink size={13} /> Maps
          </a>
        </div>
      </div>
    </div>
  )
}
