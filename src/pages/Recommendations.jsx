import { useState, useMemo } from 'react'
import { useAuth } from '../context/AuthContext'
import { getAllPlaces } from '../data/travelData'
import { useCurrency } from '../context/CurrencyContext'
import { useTrips } from '../context/TripContext'
import { useNavigate } from 'react-router-dom'
import { Sparkles, ArrowRight, MapPin, DollarSign, Heart, CheckCircle2, ChevronRight } from 'lucide-react'
import toast from 'react-hot-toast'
import './Recommendations.css'

// ── Interest configuration ──
const BUDGET_OPTIONS = [
  { key: 'budget',  emoji: '🎒', label: 'Budget Explorer',  desc: 'Under $60/day — backpacks, hostels & local food', color: '#10B981' },
  { key: 'mid',     emoji: '🧳', label: 'Smart Traveler',   desc: '$60–$120/day — comfort without overspending',   color: '#4285FF' },
  { key: 'luxury',  emoji: '👑', label: 'Luxury Seeker',    desc: '$120+/day — premium stays & curated experiences', color: '#F59E0B' },
]

const INTEREST_OPTIONS = [
  { key: 'Beach',       emoji: '🏖️', label: 'Beach & Sea',    types: ['Beach','Island','Coastal','Diving'] },
  { key: 'Mountains',   emoji: '🏔️', label: 'Mountains',      types: ['Nature','Trekking','Scenic','Adventure'] },
  { key: 'City',        emoji: '🏙️', label: 'City Life',      types: ['City','Food','Art'] },
  { key: 'Culture',     emoji: '🏛️', label: 'Culture',        types: ['Culture','History','Temples','Art'] },
  { key: 'Adventure',   emoji: '🧗', label: 'Adventure',      types: ['Adventure','Trekking','Diving','Scenic'] },
  { key: 'Food',        emoji: '🍜', label: 'Food & Cuisine', types: ['Food','City','Culture'] },
  { key: 'Nature',      emoji: '🌿', label: 'Nature',         types: ['Nature','Wildlife','Scenic','Geothermal','Fjord'] },
  { key: 'Romance',     emoji: '💑', label: 'Romance',        types: ['Island','Luxury','Beach','Scenic'] },
  { key: 'History',     emoji: '🏺', label: 'History',        types: ['History','Culture','Temples'] },
  { key: 'Wildlife',    emoji: '🦁', label: 'Wildlife',       types: ['Nature','Wildlife','Adventure'] },
  { key: 'Wellness',    emoji: '🧘', label: 'Wellness',       types: ['Island','Nature','Luxury','Scenic'] },
  { key: 'Photography', emoji: '📸', label: 'Photography',    types: ['Scenic','City','Nature','Geothermal','Fjord'] },
]

const DURATION_OPTIONS = [
  { key: 'weekend',  emoji: '⚡', label: 'Weekend Escape', desc: '2–3 days' },
  { key: 'short',    emoji: '🗓️', label: 'Short Trip',     desc: '4–7 days' },
  { key: 'medium',   emoji: '✈️', label: 'Holiday',        desc: '8–14 days' },
  { key: 'extended', emoji: '🌍', label: 'Long Journey',   desc: '15+ days' },
]

const CLIMATE_OPTIONS = [
  { key: 'tropical', emoji: '☀️', label: 'Tropical',    desc: 'Warm, humid & sunny' },
  { key: 'temperate',emoji: '🌤️', label: 'Temperate',   desc: 'Mild, 4 seasons' },
  { key: 'cold',     emoji: '❄️', label: 'Cold & Snow', desc: 'Winter wonderland' },
  { key: 'any',      emoji: '🌈', label: 'Any Climate', desc: 'Surprise me!' },
]

const BUDGET_RANGE = { budget: [0,65], mid: [55,130], luxury: [100,99999] }

// Score a place against user preferences
function scorePlace(place, interests, budget, climate) {
  let score = 0

  // Interest match
  interests.forEach(key => {
    const opt = INTEREST_OPTIONS.find(o => o.key === key)
    if (opt?.types.some(t => place.type?.includes(t))) score += 12
    else if (opt?.types.includes(place.type)) score += 10
  })

  // Budget match
  const [min, max] = BUDGET_RANGE[budget] || [0, 99999]
  if (place.avgCostPerDay >= min && place.avgCostPerDay <= max) score += 15
  else score -= 5

  // Climate (simple best-time heuristics)
  const bt = (place.bestTime || '').toLowerCase()
  if (climate === 'tropical' && (bt.includes('dec') || bt.includes('jan') || bt.includes('feb') || bt.includes('year'))) score += 8
  if (climate === 'temperate' && (bt.includes('apr') || bt.includes('may') || bt.includes('sep') || bt.includes('oct'))) score += 8
  if (climate === 'cold' && (bt.includes('dec') || bt.includes('jan') || bt.includes('snow') || bt.includes('ski'))) score += 8
  if (climate === 'any') score += 5

  // Country diversity bonus (avoid clustering)
  score += Math.random() * 3

  return score
}

const STEPS = ['Budget', 'Interests', 'Duration', 'Climate']

export default function Recommendations() {
  const { user, updateProfile } = useAuth()
  const { format } = useCurrency()
  const navigate = useNavigate()

  const savedRec = user?.recProfile || (!Array.isArray(user?.interests) ? user?.interests : null)
  const [step, setStep] = useState(0)
  const [budgetPref, setBudgetPref] = useState(savedRec?.budget || '')
  const [interests, setInterests] = useState(Array.isArray(savedRec?.list) ? savedRec.list : [])
  const [duration, setDuration] = useState('')
  const [climate, setClimate] = useState('')
  const [showResults, setShowResults] = useState(false)

  const toggleInterest = (key) =>
    setInterests(p => p.includes(key) ? p.filter(k => k !== key) : [...p, key])

  const allPlaces = useMemo(() => getAllPlaces(), [])

  const recommendations = useMemo(() => {
    if (!showResults) return []
    return allPlaces
      .map(p => ({ ...p, score: scorePlace(p, interests, budgetPref, climate) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 20)
  }, [showResults, allPlaces, interests, budgetPref, climate])

  const canNext = () => {
    if (step === 0) return !!budgetPref
    if (step === 1) return interests.length > 0
    if (step === 2) return !!duration
    if (step === 3) return !!climate
    return true
  }

  const handleNext = () => {
    if (step < 3) { setStep(s => s + 1); return }
    // Save recommendation profile without clobbering Settings travel interest tags
    updateProfile({ recProfile: { budget: budgetPref, list: interests, duration, climate } })
    setShowResults(true)
  }

  if (showResults) {
    return <RecommendationResults
      places={recommendations}
      interests={interests}
      budgetPref={budgetPref}
      format={format}
      onRedo={() => { setShowResults(false); setStep(0) }}
    />
  }

  return (
    <div className="rec-page">
      {/* Header */}
      <div className="rec-header glass">
        <div className="rec-header-left">
          <div className="badge badge-violet" style={{ marginBottom: 8 }}>
            <Sparkles size={11} /> Personalised For You
          </div>
          <h1>Find Your Perfect Destination</h1>
          <p>Answer 4 quick questions and we'll match you with ideal places from 300+ destinations.</p>
        </div>
        <div className="rec-steps-indicator">
          {STEPS.map((s, i) => (
            <div key={s} className={`rec-step-dot ${i === step ? 'active' : i < step ? 'done' : ''}`}>
              <div className="rec-step-circle">
                {i < step ? <CheckCircle2 size={14} /> : i + 1}
              </div>
              <span>{s}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Step 0 — Budget */}
      {step === 0 && (
        <div className="rec-step-content">
          <h2 className="rec-step-title">What type of traveler are you?</h2>
          <p className="rec-step-sub">Select your preferred spending level per day</p>
          <div className="rec-budget-cards">
            {BUDGET_OPTIONS.map(opt => (
              <button
                key={opt.key}
                className={`rec-budget-card glass ${budgetPref === opt.key ? 'selected' : ''}`}
                onClick={() => setBudgetPref(opt.key)}
                style={{ '--accent': opt.color }}
              >
                <div className="rec-budget-emoji">{opt.emoji}</div>
                <div className="rec-budget-label">{opt.label}</div>
                <div className="rec-budget-desc">{opt.desc}</div>
                {budgetPref === opt.key && <CheckCircle2 size={18} className="rec-check" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 1 — Interests */}
      {step === 1 && (
        <div className="rec-step-content">
          <h2 className="rec-step-title">What experiences excite you?</h2>
          <p className="rec-step-sub">Select all that apply — the more you pick, the better your matches</p>
          <div className="rec-interest-grid">
            {INTEREST_OPTIONS.map(opt => (
              <button
                key={opt.key}
                className={`rec-interest-card glass ${interests.includes(opt.key) ? 'selected' : ''}`}
                onClick={() => toggleInterest(opt.key)}
              >
                <div className="rec-interest-emoji">{opt.emoji}</div>
                <div className="rec-interest-label">{opt.label}</div>
                {interests.includes(opt.key) && <CheckCircle2 size={14} className="rec-check" />}
              </button>
            ))}
          </div>
          {interests.length > 0 && (
            <div className="rec-selected-tags">
              {interests.map(k => {
                const opt = INTEREST_OPTIONS.find(o => o.key === k)
                return <span key={k} className="rec-tag">{opt?.emoji} {opt?.label}</span>
              })}
            </div>
          )}
        </div>
      )}

      {/* Step 2 — Duration */}
      {step === 2 && (
        <div className="rec-step-content">
          <h2 className="rec-step-title">How long do you usually travel?</h2>
          <p className="rec-step-sub">We'll match destinations that suit your schedule</p>
          <div className="rec-duration-cards">
            {DURATION_OPTIONS.map(opt => (
              <button
                key={opt.key}
                className={`rec-duration-card glass ${duration === opt.key ? 'selected' : ''}`}
                onClick={() => setDuration(opt.key)}
              >
                <div className="rec-duration-emoji">{opt.emoji}</div>
                <div className="rec-duration-label">{opt.label}</div>
                <div className="rec-duration-desc">{opt.desc}</div>
                {duration === opt.key && <CheckCircle2 size={16} className="rec-check" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Step 3 — Climate */}
      {step === 3 && (
        <div className="rec-step-content">
          <h2 className="rec-step-title">What climate do you prefer?</h2>
          <p className="rec-step-sub">We'll prioritise destinations with matching weather</p>
          <div className="rec-climate-cards">
            {CLIMATE_OPTIONS.map(opt => (
              <button
                key={opt.key}
                className={`rec-climate-card glass ${climate === opt.key ? 'selected' : ''}`}
                onClick={() => setClimate(opt.key)}
              >
                <div className="rec-climate-emoji">{opt.emoji}</div>
                <div className="rec-climate-label">{opt.label}</div>
                <div className="rec-climate-desc">{opt.desc}</div>
                {climate === opt.key && <CheckCircle2 size={16} className="rec-check" />}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Nav */}
      <div className="rec-nav">
        {step > 0 && (
          <button className="btn btn-ghost" onClick={() => setStep(s => s - 1)}>
            ← Back
          </button>
        )}
        <button
          className="btn btn-primary rec-next-btn"
          onClick={handleNext}
          disabled={!canNext()}
        >
          {step === 3 ? (
            <><Sparkles size={15} /> Show My Recommendations</>
          ) : (
            <>Next <ChevronRight size={15} /></>
          )}
        </button>
      </div>
    </div>
  )
}

// ── Results ──
function RecommendationResults({ places, interests, budgetPref, format, onRedo }) {
  const { toggleFavorite, isFavorite } = useTrips()
  const navigate = useNavigate()

  return (
    <div className="rec-results">
      <div className="rec-results-header glass">
        <div>
          <div className="badge badge-cyan" style={{ marginBottom: 8 }}>
            <Sparkles size={11} /> {places.length} Personalised Matches
          </div>
          <h2>Your Perfect Destinations</h2>
          <p>Curated based on your interests · {interests.length} interest{interests.length > 1 ? 's' : ''} selected</p>
        </div>
        <button className="btn btn-ghost" onClick={onRedo}>
          Redo Quiz
        </button>
      </div>

      <div className="rec-results-grid">
        {places.map((place, idx) => (
          <div key={`${place.country}-${place.name}`} className={`rec-result-card glass ${idx < 3 ? 'top-pick' : ''}`}>
            {idx < 3 && (
              <div className="top-pick-badge">
                {idx === 0 ? '🥇 Best Match' : idx === 1 ? '🥈 Great Fit' : '🥉 Strong Pick'}
              </div>
            )}
            <div className="rec-card-img-wrap">
              <img
                src={`https://picsum.photos/seed/${encodeURIComponent(place.name)}/600/300`}
                alt={place.name}
                className="rec-card-img"
                loading="lazy"
                onError={e => { e.target.src = place.image }}
              />
              <div className="rec-card-overlay" />
              <span className="rec-card-flag">{place.flag}</span>
              <span className="badge badge-cyan rec-card-type">{place.type}</span>
            </div>
            <div className="rec-card-body">
              <div className="rec-card-top">
                <div>
                  <h3>{place.name}</h3>
                  <div className="rec-card-country">
                    <MapPin size={11} /> {place.country}
                  </div>
                </div>
                <div className="rec-card-cost">
                  <span>{format(place.avgCostPerDay)}/day</span>
                </div>
              </div>
              <p className="rec-card-desc">{place.desc}</p>
              <div className="rec-card-actions">
                <button
                  className="btn btn-primary rec-plan-btn"
                  onClick={() => navigate('/plan', {
                    state: { preCountry: place.country, prePlace: place.name }
                  })}
                >
                  Plan Trip
                </button>
                <a
                  href={place.bookingUrl}
                  target="_blank" rel="noopener noreferrer"
                  className="btn btn-ghost rec-book-btn"
                >
                  Book
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
