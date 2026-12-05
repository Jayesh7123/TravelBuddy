import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import {
  MapPin, Plane, CalendarDays, Users, Sparkles,
  Sun, Moon, CheckCircle2, ChevronDown, Globe,
  DollarSign, Clock, ArrowRight, Info,
  Luggage, Zap, Crown, AlertCircle, ExternalLink, BookOpen,
  Printer, Star, Navigation, Volume2, Wand2, Loader2, Languages
} from 'lucide-react'
import {
  INDIAN_CITIES, WORLD_DESTINATIONS, getAllPlaces,
  getFlightOptions, generateItinerary
} from '../data/travelData'
import MainItineraryMap from '../components/map/MainItineraryMap'
import NaturalLanguageTripInput from '../components/nlp/NaturalLanguageTripInput'
import ReviewSentimentModal from '../components/nlp/ReviewSentimentModal'
import TravelerPhrasebookModal from '../components/nlp/TravelerPhrasebookModal'
import {
  resolveLanguageForCountry,
  LANGUAGE_META,
  TRAVELER_PHRASEBOOK,
  translateTravelerText,
  speakPhrase
} from '../services/nlpService'
import { useTrips } from '../context/TripContext'
import toast from 'react-hot-toast'
import './TripPlanner.css'

const PREFERENCES = [
  'Beach', 'Mountains', 'City', 'Culture', 'Adventure',
  'Luxury', 'Budget', 'Food', 'Nature', 'Romance', 'Family'
]

const BUDGET_RANGES = [
  { label: 'Budget',    value: 'budget',  sub: 'Under $1,000' },
  { label: 'Mid-range', value: 'mid',     sub: '$1,000–$3,000' },
  { label: 'Premium',   value: 'premium', sub: '$3,000–$6,000' },
  { label: 'Luxury',    value: 'luxury',  sub: '$6,000+' },
]

const DAYS_OPTIONS = [3, 5, 7, 10, 14, 21]

const STEPS = ['Destination', 'Travel Options', 'Itinerary']

export default function TripPlanner() {
  const { saveTrip } = useTrips()
  const location = useLocation()
  const preState = location.state || {}

  const [step, setStep] = useState(0) // 0=dest, 1=travel, 2=itinerary
  const [fromCity, setFromCity] = useState(INDIAN_CITIES[0])
  const [selectedCountry, setSelectedCountry] = useState(preState.preCountry || '')
  const [selectedPlace, setSelectedPlace] = useState(null)
  const [travelers, setTravelers] = useState(2)
  const [days, setDays] = useState(7)
  const [budget, setBudget] = useState('')
  const [preferences, setPreferences] = useState([])
  const [startDate, setStartDate] = useState('')

  const [flightOptions, setFlightOptions] = useState([])
  const [selectedFlight, setSelectedFlight] = useState(null)

  const [itinerary, setItinerary] = useState(null)
  const [loading, setLoading] = useState(false)
  const [tripSaved, setTripSaved] = useState(false)
  const [sentimentModalPlace, setSentimentModalPlace] = useState(null)

  // Multilingual Destination Language Guide & Neural Translator state
  const [showPhrasebookModal, setShowPhrasebookModal] = useState(false)
  const [itinCustomLang, setItinCustomLang] = useState('')
  const [itinTranslateInput, setItinTranslateInput] = useState('')
  const [itinTranslateResult, setItinTranslateResult] = useState(null)
  const [itinTranslating, setItinTranslating] = useState(false)
  const [itinSpeakingIdx, setItinSpeakingIdx] = useState(null)

  const autoLangKey = resolveLanguageForCountry(
    selectedCountry || selectedPlace?.country || preState.preCountry,
    selectedPlace?.name || preState.prePlace
  )
  const destLangKey = itinCustomLang || autoLangKey
  const destLangData = TRAVELER_PHRASEBOOK[destLangKey] || TRAVELER_PHRASEBOOK['Japanese']
  const destLangMeta = LANGUAGE_META[destLangKey] || { name: destLangKey, flag: '🌐', code: 'en' }

  // Auto-sync language when country selection changes
  useEffect(() => {
    setItinCustomLang('')
    setItinTranslateResult(null)
  }, [selectedCountry, selectedPlace])

  const handleItinTranslate = async (e, overrideText, overrideLang) => {
    if (e) e.preventDefault()
    const targetText = overrideText !== undefined ? overrideText : itinTranslateInput
    const targetLang = overrideLang || destLangKey
    if (!targetText.trim()) return
    setItinTranslating(true)
    try {
      const res = await translateTravelerText(targetText, targetLang)
      setItinTranslateResult(res)
    } catch (err) {
      console.error('Itinerary translation error:', err)
      toast.error('Translation failed. Please try again.')
    } finally {
      setItinTranslating(false)
    }
  }

  const handleItinSpeak = (phrase, idx) => {
    setItinSpeakingIdx(idx)
    const res = speakPhrase(phrase.native, phrase.ttsLang || destLangData.ttsLang)
    if (!res.ok) toast.error(res.error)
    setTimeout(() => setItinSpeakingIdx(null), 2500)
  }

  const countryList = Object.keys(WORLD_DESTINATIONS).sort()
  const countryData = selectedCountry ? WORLD_DESTINATIONS[selectedCountry] : null
  const allPlaces = countryData
    ? [...countryData.popular, ...countryData.underrated]
    : []

  // Pre-fill place from navigation state (sync whenever route state changes)
  useEffect(() => {
    if (preState.preCountry) {
      setSelectedCountry(preState.preCountry)
      const cData = WORLD_DESTINATIONS[preState.preCountry]
      if (cData) {
        const all = [...(cData.popular || []), ...(cData.underrated || [])]
        const found = preState.prePlace ? all.find(p => p.name === preState.prePlace) : null
        setSelectedPlace(found || all[0] || null)
        setStep(0)
        setItinerary(null)
        setTripSaved(false)
      }
    }
  }, [preState.preCountry, preState.prePlace])

  const togglePref = (pref) => {
    setPreferences(p =>
      p.includes(pref) ? p.filter(x => x !== pref) : [...p, pref]
    )
  }

  // When place is selected, compute flight options
  useEffect(() => {
    if (!selectedPlace || !fromCity || !countryData) return
    const opts = getFlightOptions(
      fromCity.iata,
      selectedPlace.iata,
      travelers,
      countryData.region
    )
    setFlightOptions(opts)
    setSelectedFlight(opts.find(o => o.recommended) || opts[0])
  }, [selectedPlace, fromCity, travelers, countryData])

  const goToTravel = () => {
    if (!selectedCountry) { toast.error('Please select a destination country'); return }
    if (!selectedPlace) { toast.error('Please select a specific place'); return }
    setStep(1)
  }

  const generatePlan = async () => {
    if (!selectedFlight) { toast.error('Please select a flight option'); return }
    setLoading(true)
    setStep(2)
    await new Promise(r => setTimeout(r, 1800))
    const plan = generateItinerary(selectedCountry, selectedPlace, days)
    setItinerary(plan)
    setLoading(false)
    toast.success('Itinerary generated!', { icon: '✈️' })
  }

  const totalFlightCost = selectedFlight?.price || 0
  const totalStayCost = selectedPlace ? selectedPlace.avgCostPerDay * days * travelers : 0
  const grandTotal = totalFlightCost + totalStayCost

  const handleApplyNlp = async (parsed) => {
    if (!parsed || !parsed.destination) {
      toast.error('Could not identify a destination. Please include a city or country.')
      return
    }

    const all = getAllPlaces()
    const targetPlaceName = parsed.place || parsed.destination
    let foundPlace = all.find(p =>
      p.name.toLowerCase() === targetPlaceName.toLowerCase() ||
      p.name.toLowerCase().includes(targetPlaceName.toLowerCase())
    )

    if (!foundPlace && parsed.country) {
      const cData = WORLD_DESTINATIONS[parsed.country]
      if (cData?.popular?.length) {
        foundPlace = { ...cData.popular[0], country: parsed.country }
      } else {
        foundPlace = all.find(p => p.country?.toLowerCase() === parsed.country.toLowerCase())
      }
    }

    if (foundPlace) {
      const country = foundPlace.country
      setSelectedCountry(country)
      setSelectedPlace(foundPlace)
      if (parsed.days) setDays(parsed.days)
      if (parsed.travelers) setTravelers(parsed.travelers)
      if (parsed.budgetTier) setBudget(parsed.budgetTier)
      if (parsed.travelStyle && parsed.travelStyle.length > 0) {
        setPreferences(parsed.travelStyle)
      }

      toast.success(`Trip ready: ${foundPlace.name}, ${country} (${parsed.days || 5} days)! ✈️`)

      // Auto-compute flight options & generate plan
      const cData = WORLD_DESTINATIONS[country]
      if (cData && fromCity) {
        const opts = getFlightOptions(
          fromCity.iata,
          foundPlace.iata,
          parsed.travelers || 2,
          cData.region
        )
        const flight = opts.find(o => o.recommended) || opts[0]
        setFlightOptions(opts)
        setSelectedFlight(flight)

        setLoading(true)
        setStep(2)
        await new Promise(r => setTimeout(r, 1400))
        const plan = generateItinerary(country, foundPlace, parsed.days || 5)
        setItinerary(plan)
        setLoading(false)
        toast.success('AI Itinerary generated successfully from your prompt! 🎉', { duration: 4000 })
      } else {
        setStep(1)
      }
    } else {
      toast.error(`Destination "${parsed.destination}" not found. Please try another place.`)
    }
  }

  return (
    <div className="planner-page">
      {/* AI Natural Language Prompt-to-Trip Input */}
      {step === 0 && (
        <NaturalLanguageTripInput onApply={handleApplyNlp} />
      )}
      {/* Step indicator */}
      <div className="planner-steps glass">
        {STEPS.map((s, i) => (
          <button
            key={s}
            className={`planner-step ${i === step ? 'active' : ''} ${i < step ? 'done' : ''}`}
            onClick={() => i < step && setStep(i)}
          >
            <span className="step-num">{i < step ? <CheckCircle2 size={14} /> : i + 1}</span>
            <span className="step-label">{s}</span>
          </button>
        ))}
      </div>

      <div className="planner-layout">

        {/* ── STEP 0: Destination Selection ── */}
        {step === 0 && (
          <>
            <div className="planner-form-col">
              <div className="planner-form glass">
                <div className="planner-form-header">
                  <div className="planner-form-icon"><Globe size={18} /></div>
                  <div>
                    <h2>Choose Your Destination</h2>
                    <p>Select a country, then pick a specific place.</p>
                  </div>
                </div>

                {/* From */}
                <div className="form-group">
                  <label className="form-label">🛫 Departing From</label>
                  <div className="custom-select">
                    <select
                      value={fromCity.iata}
                      onChange={e => setFromCity(INDIAN_CITIES.find(c => c.iata === e.target.value))}
                      className="form-select"
                    >
                      {INDIAN_CITIES.map(c => (
                        <option key={c.iata} value={c.iata}>{c.label}</option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="select-chevron" />
                  </div>
                </div>

                {/* Country */}
                <div className="form-group">
                  <label className="form-label">🌍 Destination Country</label>
                  <div className="custom-select">
                    <select
                      value={selectedCountry}
                      onChange={e => { setSelectedCountry(e.target.value); setSelectedPlace(null) }}
                      className="form-select"
                    >
                      <option value="">— Select a country —</option>
                      {countryList.map(c => (
                        <option key={c} value={c}>
                          {WORLD_DESTINATIONS[c].flag} {c}
                        </option>
                      ))}
                    </select>
                    <ChevronDown size={14} className="select-chevron" />
                  </div>
                  {selectedCountry && (
                    <div className="destination-lang-preview-chip">
                      <Globe size={13} color="#35D6E8" />
                      <span>
                        {selectedPlace ? `Local Language Detected (${selectedPlace.name}):` : 'Destination Language Detected:'} <strong>{destLangData.flag} {destLangData.name}</strong> ({destLangMeta.code?.toUpperCase()}) — Language guide will automatically set for your trip.
                      </span>
                    </div>
                  )}
                </div>

                {/* Dates & Travelers */}
                <div className="form-row-2">
                  <div className="form-group">
                    <label className="form-label">📅 Start Date</label>
                    <input
                      type="date"
                      className="form-input"
                      value={startDate}
                      min={new Date().toISOString().split('T')[0]}
                      onChange={e => setStartDate(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">🗓️ Duration</label>
                    <div className="custom-select">
                      <select
                        value={days}
                        onChange={e => setDays(Number(e.target.value))}
                        className="form-select"
                      >
                        {DAYS_OPTIONS.map(d => (
                          <option key={d} value={d}>{d} days</option>
                        ))}
                      </select>
                      <ChevronDown size={14} className="select-chevron" />
                    </div>
                  </div>
                </div>

                {/* Travelers */}
                <div className="form-group">
                  <label className="form-label">👥 Travellers</label>
                  <div className="traveler-counter">
                    <button
                      className="counter-btn"
                      onClick={() => setTravelers(t => Math.max(1, t - 1))}
                    >−</button>
                    <div className="counter-display">
                      <Users size={14} />
                      <span>{travelers} {travelers === 1 ? 'person' : 'people'}</span>
                    </div>
                    <button
                      className="counter-btn"
                      onClick={() => setTravelers(t => Math.min(20, t + 1))}
                    >+</button>
                  </div>
                </div>

                {/* Budget */}
                <div className="form-group">
                  <label className="form-label">💰 Budget Range (per person)</label>
                  <div className="budget-options">
                    {BUDGET_RANGES.map(opt => (
                      <button
                        key={opt.value}
                        className={`budget-option ${budget === opt.value ? 'active' : ''}`}
                        onClick={() => setBudget(opt.value)}
                      >
                        <strong>{opt.label}</strong>
                        <span>{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preferences */}
                <div className="form-group">
                  <label className="form-label">🎯 Travel Style</label>
                  <div className="pref-tags">
                    {PREFERENCES.map(pref => (
                      <button
                        key={pref}
                        className={`pref-tag ${preferences.includes(pref) ? 'active' : ''}`}
                        onClick={() => togglePref(pref)}
                      >
                        {preferences.includes(pref) && <CheckCircle2 size={12} />}
                        {pref}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  className="btn btn-primary generate-btn"
                  onClick={goToTravel}
                  disabled={!selectedCountry || !selectedPlace}
                >
                  <ArrowRight size={16} /> Continue to Travel Options
                </button>
              </div>
            </div>

            {/* Right: Country info + place picker */}
            <div className="planner-output-col">
              {!selectedCountry ? (
                <div className="planner-empty glass">
                  <div className="planner-empty-icon"><Globe size={36} /></div>
                  <h3>Select a Country</h3>
                  <p>Choose a destination country to see popular and underrated places with real travel insights.</p>
                  <div className="country-quick-picks">
                    {['Japan', 'Thailand', 'Italy', 'Bali', 'Maldives', 'Greece'].map(c => (
                      <button
                        key={c}
                        className="country-quick-btn glass"
                        onClick={() => { setSelectedCountry(c); setSelectedPlace(null) }}
                      >
                        {WORLD_DESTINATIONS[c].flag} {c}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="country-panel">
                  {/* Country hero */}
                  <div className="country-hero glass">
                    <img
                      src={countryData.image}
                      alt={selectedCountry}
                      className="country-hero-img"
                      onError={e => { e.target.src = `https://source.unsplash.com/800x300/?${selectedCountry},travel` }}
                    />
                    <div className="country-hero-overlay" />
                    <div className="country-hero-content">
                      <h2>{countryData.flag} {selectedCountry}</h2>
                      <div className="country-tags">
                        <span className="badge badge-blue">{countryData.region}</span>
                        <span className="badge badge-cyan">{countryData.currency}</span>
                      </div>
                    </div>
                  </div>

                  {/* Country info */}
                  <div className="country-info glass">
                    <div className="info-row"><Info size={13} /><span><strong>Visa:</strong> {countryData.visa}</span></div>
                    <div className="info-row"><Clock size={13} /><span><strong>Timezone:</strong> {countryData.timezone}</span></div>
                    <div className="info-row"><Globe size={13} /><span><strong>Language:</strong> {selectedPlace ? `${destLangData.flag} ${destLangData.name} (${selectedPlace.name})` : countryData.language}</span></div>
                  </div>

                  {/* Popular places */}
                  <div className="places-section">
                    <h3 className="places-heading">⭐ Popular Places</h3>
                    <div className="places-grid">
                      {countryData.popular.map(place => (
                        <PlaceCard
                          key={place.name}
                          place={place}
                          selected={selectedPlace?.name === place.name}
                          onSelect={() => setSelectedPlace(place)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Underrated places */}
                  <div className="places-section">
                    <h3 className="places-heading">💎 Hidden Gems</h3>
                    <div className="places-grid">
                      {countryData.underrated.map(place => (
                        <PlaceCard
                          key={place.name}
                          place={place}
                          selected={selectedPlace?.name === place.name}
                          onSelect={() => setSelectedPlace(place)}
                          gem
                        />
                      ))}
                    </div>
                  </div>

                  {/* Interactive Flight & Route Preview Map */}
                  {selectedPlace && selectedPlace.lat && (
                    <div style={{ marginTop: 20 }}>
                      <MainItineraryMap
                        fromCity={fromCity}
                        destinationPlace={selectedPlace}
                        country={selectedCountry}
                        itinerary={[]}
                      />
                    </div>
                  )}
                </div>
              )}
            </div>
          </>
        )}

        {/* ── STEP 1: Travel Options ── */}
        {step === 1 && selectedPlace && (
          <>
            <div className="planner-form-col">
              <div className="planner-form glass">
                <div className="planner-form-header">
                  <div className="planner-form-icon"><Plane size={18} /></div>
                  <div>
                    <h2>Travel Options</h2>
                    <p>{fromCity.name} → {selectedPlace.name}, {selectedCountry}</p>
                  </div>
                </div>

                <div className="route-summary">
                  <div className="route-chip">
                    <MapPin size={13} /> {fromCity.name}
                  </div>
                  <ArrowRight size={16} style={{ color: 'var(--accent-blue)' }} />
                  <div className="route-chip">
                    <MapPin size={13} /> {selectedPlace.name}
                  </div>
                  <div className="route-meta">
                    <span><Users size={12} /> {travelers}</span>
                    <span><CalendarDays size={12} /> {days} days</span>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">✈️ Select Flight Class</label>
                  <div className="flight-options-list">
                    {flightOptions.map(opt => (
                      <button
                        key={opt.id}
                        className={`flight-option-card ${selectedFlight?.id === opt.id ? 'selected' : ''}`}
                        onClick={() => setSelectedFlight(opt)}
                      >
                        <div className="flight-option-top">
                          <div className="flight-class-info">
                            {opt.id === 'biz' && <Crown size={14} style={{ color: '#F59E0B' }} />}
                            {opt.id === 'premium' && <Zap size={14} style={{ color: 'var(--accent-cyan)' }} />}
                            {opt.id === 'eco' && <Luggage size={14} style={{ color: 'var(--accent-blue)' }} />}
                            <div>
                              <div className="flight-class-name">{opt.class}</div>
                              <div className="flight-airline">{opt.airline}</div>
                            </div>
                          </div>
                          <div className="flight-price-block">
                            <div className="flight-total-price">{opt.priceLabel}</div>
                            <div className="flight-per-person">{opt.perPerson}</div>
                          </div>
                        </div>
                        <div className="flight-option-meta">
                          <span><Clock size={11} /> {opt.duration}</span>
                          <span><Plane size={11} /> {opt.stops}</span>
                          {opt.recommended && <span className="recommended-tag">Recommended</span>}
                        </div>
                        <div className="flight-features">
                          {opt.features.map(f => (
                            <span key={f} className="flight-feature-tag">{f}</span>
                          ))}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cost summary */}
                <div className="cost-summary glass">
                  <h4 className="cost-summary-title">💰 Estimated Total Cost</h4>
                  <div className="cost-row">
                    <span>Flights ({travelers} pax)</span>
                    <strong>${totalFlightCost.toLocaleString()}</strong>
                  </div>
                  <div className="cost-row">
                    <span>Accommodation ({days} nights, avg)</span>
                    <strong>${Math.round(selectedPlace.avgCostPerDay * 0.4 * days * travelers).toLocaleString()}</strong>
                  </div>
                  <div className="cost-row">
                    <span>Food & Activities ({days} days)</span>
                    <strong>${Math.round(selectedPlace.avgCostPerDay * 0.6 * days * travelers).toLocaleString()}</strong>
                  </div>
                  <div className="cost-divider" />
                  <div className="cost-row cost-total">
                    <span>Grand Total</span>
                    <strong className="total-price">${grandTotal.toLocaleString()}</strong>
                  </div>
                  <div className="cost-row cost-per">
                    <span>Per Person</span>
                    <strong>${Math.round(grandTotal / travelers).toLocaleString()}</strong>
                  </div>
                </div>

                <div className="planner-nav-btns">
                  <button className="btn btn-ghost" onClick={() => setStep(0)}>← Back</button>
                  <button className="btn btn-primary generate-btn" onClick={generatePlan}>
                    <Sparkles size={15} /> Generate Itinerary
                  </button>
                </div>
              </div>
            </div>

            <div className="planner-output-col">
              <div className="place-detail-card glass">
                <img
                  src={`https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?w=700&q=80`}
                  alt={selectedPlace.name}
                  className="place-detail-img"
                  onError={e => { e.target.src = `https://source.unsplash.com/700x300/?${selectedPlace.name},travel` }}
                />
                <div className="place-detail-body">
                  <div className="place-detail-header">
                    <div>
                      <h2>{selectedPlace.name}</h2>
                      <div className="place-detail-country">
                        <MapPin size={13} /> {selectedCountry}
                      </div>
                    </div>
                    <span className="badge badge-cyan">{selectedPlace.type}</span>
                  </div>
                  <p className="place-detail-desc">{selectedPlace.desc}</p>
                  <div className="place-detail-meta">
                    <div className="meta-chip">
                      <CalendarDays size={13} />
                      <div>
                        <div className="meta-label">Best Time</div>
                        <div className="meta-value">{selectedPlace.bestTime}</div>
                      </div>
                    </div>
                    <div className="meta-chip">
                      <DollarSign size={13} />
                      <div>
                        <div className="meta-label">Avg Cost / Day</div>
                        <div className="meta-value">${selectedPlace.avgCostPerDay} / person</div>
                      </div>
                    </div>
                  </div>

                  <div className="visa-note">
                    <AlertCircle size={13} />
                    <span>{countryData.visa}</span>
                  </div>
                </div>
              </div>

              {/* Nearby also-consider */}
              <div className="also-consider glass">
                <h4>Also consider nearby</h4>
                <div className="also-list">
                  {allPlaces.filter(p => p.name !== selectedPlace.name).slice(0, 3).map(p => (
                    <button
                      key={p.name}
                      className="also-item"
                      onClick={() => setSelectedPlace(p)}
                    >
                      <div className="also-info">
                        <div className="also-name">{p.name}</div>
                        <div className="also-type">{p.type}</div>
                      </div>
                      <div className="also-cost">${p.avgCostPerDay}/day</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Real booking links */}
              <div className="real-links-card glass">
                <h4 className="real-links-title">🔗 Quick Booking Links</h4>
                <div className="real-links-grid">
                  <a href={selectedPlace.bookingUrl} target="_blank" rel="noopener noreferrer" className="real-link-btn">
                    <ExternalLink size={13} /> 🏨 Hotels (Booking.com)
                  </a>
                  <a href={selectedPlace.tripAdvisorUrl} target="_blank" rel="noopener noreferrer" className="real-link-btn">
                    <ExternalLink size={13} /> 🍽️ Restaurants (TripAdvisor)
                  </a>
                  <a href={selectedPlace.klookUrl} target="_blank" rel="noopener noreferrer" className="real-link-btn">
                    <ExternalLink size={13} /> 🎡 Activities (Klook)
                  </a>
                  <a href={selectedPlace.mapsUrl} target="_blank" rel="noopener noreferrer" className="real-link-btn">
                    <ExternalLink size={13} /> 🗺️ Maps (Google)
                  </a>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ── STEP 2: Itinerary ── */}
        {step === 2 && (
          <div className="itinerary-full-col">
            {loading ? (
              <div className="planner-loading glass">
                <div className="loading-animation">
                  <Sparkles size={28} className="loading-spin" />
                </div>
                <h3>Building your {days}-day itinerary…</h3>
                <p>{selectedPlace?.name}, {selectedCountry} · {travelers} traveller{travelers > 1 ? 's' : ''}</p>
                <div className="loading-steps">
                  {['Researching best routes', 'Curating local experiences', 'Optimising your schedule', 'Adding local tips'].map((s, i) => (
                    <div key={i} className="loading-step">
                      <div className="step-dot" style={{ animationDelay: `${i * 0.3}s` }} />
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : itinerary && (
              <div className="itinerary-result">
                {/* Header */}
                <div className="itinerary-header glass">
                  <div className="itin-header-left">
                    <h2>{selectedPlace?.name}, {selectedCountry}</h2>
                    <div className="itin-header-meta">
                      <span><CalendarDays size={13} /> {days} days</span>
                      <span><Users size={13} /> {travelers} traveller{travelers > 1 ? 's' : ''}</span>
                      <span><Plane size={13} /> {selectedFlight?.class}</span>
                      <span className="itin-total-price"><DollarSign size={13} /> ${grandTotal.toLocaleString()} total</span>
                    </div>
                  </div>
                  <div className="itin-header-actions">
                    <button className="btn btn-ghost" onClick={() => { setStep(1); setItinerary(null); setTripSaved(false) }}>← Edit</button>
                    <button
                      className="btn btn-ghost"
                      onClick={() => setShowPhrasebookModal(true)}
                      title={`Open ${destLangData.name} Phrasebook & Audio Guide`}
                      style={{ color: '#35D6E8', borderColor: 'rgba(53, 214, 232, 0.35)' }}
                    >
                      <Languages size={14} /> {destLangData.flag} {destLangData.name} Guide
                    </button>
                    <button
                      className="btn btn-ghost"
                      onClick={() => setSentimentModalPlace(selectedPlace)}
                      title="View Verified Traveler Reviews & Insights"
                      style={{ color: '#A78BFA', borderColor: 'rgba(167, 139, 250, 0.35)' }}
                    >
                      <Sparkles size={14} /> Reviews &amp; Insights
                    </button>
                    <button className="btn btn-ghost" onClick={() => window.print()} title="Print or Save as PDF Travel Pass">
                      <Printer size={14} /> Print / PDF
                    </button>
                    <button
                      className="btn btn-primary"
                      disabled={tripSaved}
                      onClick={() => {
                        saveTrip({
                          destination: selectedPlace.name,
                          country: selectedCountry,
                          days,
                          travelers,
                          budget,
                          grandTotal,
                          flightClass: selectedFlight?.class,
                          image: countryData.image,
                          status: 'upcoming',
                          dates: startDate
                            ? `${new Date(startDate).toLocaleDateString('en-IN', { day:'numeric', month:'short' })} · ${days} days`
                            : `${days} days`,
                          place: selectedPlace,
                          itinerary: itinerary,
                        })
                        setTripSaved(true)
                        toast.success('Trip saved to My Trips!', { icon: '🗺️' })
                      }}
                    >
                      {tripSaved ? '✓ Trip Saved!' : 'Save Trip'}
                    </button>
                  </div>
                </div>

                {/* Budget overview */}
                <div className="itin-budget-row">
                  <div className="itin-budget-card glass">
                    <Plane size={16} style={{ color: 'var(--accent-blue)' }} />
                    <div>
                      <div className="ibudget-label">Flights</div>
                      <div className="ibudget-value">${totalFlightCost.toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="itin-budget-card glass">
                    <MapPin size={16} style={{ color: 'var(--accent-cyan)' }} />
                    <div>
                      <div className="ibudget-label">Stay ({days} nights)</div>
                      <div className="ibudget-value">${Math.round(selectedPlace.avgCostPerDay * 0.4 * days * travelers).toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="itin-budget-card glass">
                    <DollarSign size={16} style={{ color: 'var(--accent-violet)' }} />
                    <div>
                      <div className="ibudget-label">Food & Activities</div>
                      <div className="ibudget-value">${Math.round(selectedPlace.avgCostPerDay * 0.6 * days * travelers).toLocaleString()}</div>
                    </div>
                  </div>
                  <div className="itin-budget-card glass highlight-card">
                    <Crown size={16} style={{ color: '#F59E0B' }} />
                    <div>
                      <div className="ibudget-label">Grand Total</div>
                      <div className="ibudget-value total-highlight">${grandTotal.toLocaleString()}</div>
                    </div>
                  </div>
                </div>

                {/* Step 2 Connected Journey & Daily Route Map */}
                {selectedPlace && (
                  <MainItineraryMap
                    fromCity={fromCity}
                    destinationPlace={selectedPlace}
                    country={selectedCountry}
                    itinerary={itinerary}
                  />
                )}

                {/* 🌐 Real-Time Local Language Guide & Voice Translator Card */}
                <div className="itin-lang-card glass">
                  <div className="itin-lang-card-header">
                    <div className="itin-lang-title-col">
                      <div className="itin-lang-badge">
                        <Globe size={13} />
                        <span>Native Language Intelligence · {destLangData.flag} {destLangData.name} ({destLangMeta.code?.toUpperCase()})</span>
                      </div>
                      <h3>Local Language &amp; Voice Guide for {selectedPlace?.name}, {selectedCountry}</h3>
                      <p className="itin-lang-sub">
                        Translate ANY English word or sentence in real-time, plus hear instant native audio pronunciation for food, transit &amp; safety.
                      </p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-ghost itin-open-phrasebook-btn"
                      onClick={() => setShowPhrasebookModal(true)}
                    >
                      <Languages size={15} /> Open Full Phrasebook ({Object.keys(TRAVELER_PHRASEBOOK).length} Languages)
                    </button>
                  </div>

                  {/* Real-time Custom Translator Input Inside Itinerary */}
                  <div className="itin-translator-box">
                    <div className="itin-translator-head-row">
                      <div className="itin-translator-title">
                        <Wand2 size={14} color="#35D6E8" />
                        <span>Translate Custom Phrases (English ↔ <strong>{destLangData.name}</strong>):</span>
                      </div>
                      <span className="itin-auto-badge">✓ Auto-Selected for {selectedCountry || 'Trip'}</span>
                    </div>

                    {/* Quick Language Switch Tabs */}
                    <div className="itin-lang-tabs-bar">
                      <span className="itin-lang-bar-label">Language:</span>
                      <div className="itin-lang-pills">
                        {Object.keys(TRAVELER_PHRASEBOOK).map(langKey => {
                          const l = TRAVELER_PHRASEBOOK[langKey]
                          const isSelected = destLangKey === langKey
                          return (
                            <button
                              key={langKey}
                              type="button"
                              className={`itin-lang-pill ${isSelected ? 'active' : ''}`}
                              onClick={() => {
                                setItinCustomLang(langKey)
                                const textToTranslate = itinTranslateInput.trim() || itinTranslateResult?.en || ''
                                if (textToTranslate) {
                                  if (!itinTranslateInput.trim()) setItinTranslateInput(textToTranslate)
                                  handleItinTranslate(null, textToTranslate, langKey)
                                }
                              }}
                            >
                              <span>{l.flag}</span>
                              <span>{l.name}</span>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    <form onSubmit={handleItinTranslate} className="itin-translator-form">
                      <input
                        type="text"
                        className="itin-translator-input"
                        placeholder={`Type anything in English (e.g. we have only 1000 / table for 2 please / is this vegetarian?)...`}
                        value={itinTranslateInput}
                        onChange={e => {
                          setItinTranslateInput(e.target.value)
                          if (!e.target.value.trim()) setItinTranslateResult(null)
                        }}
                      />
                      <button
                        type="submit"
                        className="btn btn-primary itin-trans-btn"
                        disabled={itinTranslating}
                      >
                        {itinTranslating ? (
                          <>
                            <Loader2 size={13} className="loading-spin" /> Translating…
                          </>
                        ) : (
                          <>
                            Translate <ArrowRight size={13} />
                          </>
                        )}
                      </button>
                    </form>

                    {/* Quick suggestion test pills */}
                    <div className="itin-quick-queries">
                      <span className="itin-quick-label">Try asking:</span>
                      {['we have only 1000', 'Is this pure vegetarian?', 'Where is the beach?', 'How much is taxi to hotel?'].map(q => (
                        <button
                          key={q}
                          type="button"
                          className="itin-quick-pill"
                          onClick={() => {
                            setItinTranslateInput(q)
                            setItinTranslating(true)
                            translateTravelerText(q, destLangKey).then(r => {
                              setItinTranslateResult(r)
                              setItinTranslating(false)
                            })
                          }}
                        >
                          "{q}"
                        </button>
                      ))}
                    </div>

                    {/* Live Translation Result */}
                    {itinTranslateResult && (
                      <div className="itin-trans-result-card">
                        <div className="itin-trans-result-top">
                          <div className="itin-result-meta-row">
                            <span className="badge badge-cyan">
                              {itinTranslateResult.reverseMode ? '✓ Translated to English' : '✓ Instant Local Translation'}
                            </span>
                            <span className="tpm-source-tag">{itinTranslateResult.source || 'Live Translation'}</span>
                          </div>
                          <button
                            type="button"
                            className={`tpm-speak-btn ${itinSpeakingIdx === 'itin-custom' ? 'speaking' : ''}`}
                            onClick={() => handleItinSpeak(itinTranslateResult, 'itin-custom')}
                          >
                            <Volume2 size={15} />
                            <span>{itinSpeakingIdx === 'itin-custom' ? 'Speaking...' : 'Pronounce Audio'}</span>
                          </button>
                        </div>

                        {/* 1. Input Text */}
                        <div className="tpm-phrase-en-box">
                          <span className="tpm-phrase-en-label">{itinTranslateResult.reverseMode ? 'Original Text:' : 'English Input:'}</span>
                          <span className="tpm-phrase-en">"{itinTranslateResult.en}"</span>
                        </div>

                        {/* 2. Native Script Translation */}
                        <div className="tpm-phrase-native-box">
                          <div className="tpm-native-title-row">
                            <span className="tpm-phrase-native-label">
                              {itinTranslateResult.reverseMode ? 'English Meaning (EN):' : `${destLangData.name} (${destLangMeta.code?.toUpperCase()}):`}
                            </span>
                            <span className="tpm-script-chip">{itinTranslateResult.reverseMode ? 'English' : (destLangMeta.script || 'Local Script')}</span>
                          </div>
                          <div className="tpm-phrase-native">{itinTranslateResult.native}</div>
                        </div>

                        {/* 3. English Sentence / Pronunciation */}
                        {!itinTranslateResult.reverseMode && (
                          <div className="tpm-english-sentence-box">
                            <span className="tpm-english-sentence-label">
                              🗣️ How to Read / Say in English Letters:
                            </span>
                            <div className="tpm-english-sentence">
                              "{itinTranslateResult.englishSentence || itinTranslateResult.phonetic || itinTranslateResult.native}"
                            </div>
                          </div>
                        )}

                        {/* 4. Word-by-Word Key Vocabulary */}
                        {itinTranslateResult.wordBreakdown && itinTranslateResult.wordBreakdown.length > 0 && (
                          <div className="tpm-word-breakdown">
                            <span className="tpm-word-breakdown-label">Key Words:</span>
                            <div className="tpm-word-chips">
                              {itinTranslateResult.wordBreakdown.map((wb, i) => (
                                <span key={i} className="tpm-word-chip">
                                  <strong>{wb.word}</strong> → {wb.native} <em>({wb.pronunciation})</em>
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Curated Local Essential Phrases with Audio */}
                  <div className="itin-phrases-header">
                    <h4>Essential Phrases for {selectedPlace?.name} Travelers</h4>
                  </div>
                  <div className="itin-phrases-grid">
                    {(destLangData.phrases || []).slice(0, 4).map((p, idx) => (
                      <div key={idx} className="itin-phrase-chip">
                        <div className="itin-phrase-chip-header">
                          <span className="itin-phrase-cat">{p.category}</span>
                          <button
                            type="button"
                            className={`tpm-speak-btn mini ${itinSpeakingIdx === idx ? 'speaking' : ''}`}
                            onClick={() => handleItinSpeak(p, idx)}
                            title="Pronounce audio"
                          >
                            <Volume2 size={13} />
                            <span>{itinSpeakingIdx === idx ? 'Playing' : 'Listen'}</span>
                          </button>
                        </div>
                        <div className="ipc-en">{p.en}</div>
                        <div className="ipc-native">{p.native}</div>
                        <div className="ipc-phonetic">"{p.phonetic}"</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Day cards */}
                {itinerary.map(day => (
                  <div key={day.day} className="day-card glass">
                    <div className="day-label">
                      <span className="day-number">Day {day.day}</span>
                      <span className="day-date">{day.date}</span>
                      <span className="day-est-cost">~${day.estimatedCost}/person</span>
                    </div>

                    <div className="day-card-grid">
                      {/* Left: Timeline & Map */}
                      <div className="day-schedule-col">
                        <div className="timeline">
                          {[
                            { key: 'morning',   label: 'Morning',   Icon: Sun,    color: '#F59E0B' },
                            { key: 'afternoon', label: 'Afternoon', Icon: MapPin, color: '#4285FF' },
                            { key: 'evening',   label: 'Evening',   Icon: Moon,   color: '#8B5CF6' },
                          ].map(({ key, label, Icon, color }) => (
                            <div key={key} className="timeline-item">
                              <div className="timeline-marker">
                                <div className="timeline-icon" style={{ background: `${color}22`, color }}>
                                  <Icon size={13} />
                                </div>
                                <div className="timeline-line" />
                              </div>
                              <div className="timeline-content">
                                <div className="timeline-time">{label}</div>
                                <div className="timeline-activity">{day[key].activity}</div>
                                <div className="timeline-notes">{day[key].notes}</div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Day quick links */}
                        <div className="day-links">
                          <a href={`https://www.booking.com/searchresults.html?ss=${encodeURIComponent(selectedPlace.name)}`} target="_blank" rel="noopener noreferrer" className="day-link-btn">
                            🏨 Hotels
                          </a>
                          <a href={`https://www.tripadvisor.com/Search?q=restaurants+${encodeURIComponent(selectedPlace.name)}`} target="_blank" rel="noopener noreferrer" className="day-link-btn">
                            🍽️ Restaurants
                          </a>
                          <a href={`https://www.google.com/maps/search/attractions+${encodeURIComponent(selectedPlace.name)}`} target="_blank" rel="noopener noreferrer" className="day-link-btn">
                            🗺️ Attractions
                          </a>
                          <a href={`https://www.klook.com/en-IN/search/?query=${encodeURIComponent(selectedPlace.name)}`} target="_blank" rel="noopener noreferrer" className="day-link-btn">
                            🎡 Activities
                          </a>
                        </div>
                      </div>

                      {/* Right: Panel of cards for all real places of the day */}
                      <DayPlacesPanel
                        day={day}
                        destinationPlace={selectedPlace}
                        country={selectedCountry}
                      />
                    </div>
                  </div>
                ))}

                <div className="itin-footer glass">
                  <div className="footer-note">
                    <AlertCircle size={14} />
                    <span>Prices are estimates based on typical rates. Flight prices vary by season and availability. Always check live fares on Google Flights or MakeMyTrip before booking.</span>
                  </div>
                  <button className="btn btn-primary" onClick={() => toast('Booking integration coming soon!', { icon: '🎫' })}>
                    Book Now
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* AI Sentiment Analysis Modal */}
      {sentimentModalPlace && (
        <ReviewSentimentModal
          placeName={sentimentModalPlace.name}
          country={sentimentModalPlace.country || selectedCountry}
          onClose={() => setSentimentModalPlace(null)}
        />
      )}

      {/* Multilingual Traveler Phrasebook & Voice Guide Modal */}
      {showPhrasebookModal && (
        <TravelerPhrasebookModal
          initialLang={destLangKey}
          onClose={() => setShowPhrasebookModal(false)}
        />
      )}
    </div>
  )
}

// ── Place Card ──
function PlaceCard({ place, selected, onSelect, gem }) {
  return (
    <button
      className={`place-card ${selected ? 'selected' : ''} ${gem ? 'gem' : ''}`}
      onClick={onSelect}
    >
      <div className="place-card-top">
        <div className="place-card-info">
          <div className="place-card-name">{place.name}</div>
          <div className="place-card-type">{place.type}</div>
        </div>
        <div className="place-card-cost">
          <DollarSign size={11} />
          <span>${place.avgCostPerDay}/day</span>
        </div>
      </div>
      <div className="place-card-desc">{place.desc}</div>
      <div className="place-card-footer">
        <span className="best-time"><CalendarDays size={11} /> {place.bestTime}</span>
        {selected && <span className="selected-badge"><CheckCircle2 size={12} /> Selected</span>}
      </div>
    </button>
  )
}

// ── Panel of Real Places with Ratings & Google Maps (Right Column) ──
function DayPlacesPanel({ day, destinationPlace, country }) {
  if (!destinationPlace) return null

  const placesList = (day.places && day.places.length > 0)
    ? day.places
    : [
        {
          name: day.morning?.activity || `${destinationPlace.name} Morning Landmark`,
          time: 'Morning',
          category: 'Cultural & Historic Landmark',
          rating: 4.8,
          reviewsCount: '15,000+',
          googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((day.morning?.activity || destinationPlace.name) + ' ' + (country || ''))}`
        },
        {
          name: day.afternoon?.activity || `${destinationPlace.name} Local Cuisine & Attractions`,
          time: 'Afternoon',
          category: 'Famous Local Dining & Sightseeing',
          rating: 4.7,
          reviewsCount: '12,000+',
          googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((day.afternoon?.activity || destinationPlace.name) + ' ' + (country || ''))}`
        },
        {
          name: day.evening?.activity || `${destinationPlace.name} Scenic Sunset Viewpoint`,
          time: 'Evening',
          category: 'Scenic Viewpoint & Night Promenade',
          rating: 4.8,
          reviewsCount: '18,500+',
          googleMapsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((day.evening?.activity || destinationPlace.name) + ' ' + (country || ''))}`
        }
      ]

  // Multi-stop directions query for this day's places
  const dayRouteQuery = placesList.length > 1
    ? `https://www.google.com/maps/dir/${placesList.map(p => encodeURIComponent(p.name + ' ' + destinationPlace.name)).join('/')}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(placesList[0]?.name + ' ' + destinationPlace.name)}`

  return (
    <div className="day-places-panel">
      <div className="places-panel-header">
        <div className="pph-title">
          <span className="google-icon-badge">G</span>
          <span>Day {day.day} Places &amp; Ratings</span>
        </div>
        <span className="badge badge-cyan">{placesList.length} Places</span>
      </div>

      <div className="day-places-list">
        {placesList.map((place, idx) => {
          const timeIcon = place.time === 'Morning' ? '🌅' : place.time === 'Afternoon' ? '☀️' : '🌙'
          const timeBadgeClass = place.time === 'Morning' ? 'badge-blue' : place.time === 'Afternoon' ? 'badge-cyan' : 'badge-violet'
          const mapsUrl = place.googleMapsUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place.name + ' ' + destinationPlace.name)}`

          return (
            <div key={idx} className="day-place-card glass">
              <div className="dpc-top">
                <span className={`badge ${timeBadgeClass} dpc-time-badge`}>
                  {timeIcon} {place.time || `Stop ${idx + 1}`}
                </span>
                <span className="dpc-category">{place.category}</span>
              </div>

              <h5 className="dpc-name">{place.name}</h5>

              <div className="dpc-rating-row">
                <div className="dpc-stars">
                  <Star size={13} fill="#F59E0B" color="#F59E0B" />
                  <strong>{place.rating || '4.8'}</strong>
                </div>
                <span className="dpc-reviews-count">({place.reviewsCount || '10,000+'} on Google)</span>
              </div>

              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="dpc-maps-btn"
                title={`Open ${place.name} on Google Maps`}
              >
                <ExternalLink size={12} /> View on Google Maps ↗
              </a>
            </div>
          )
        })}
      </div>

      {/* Button to open this day's connected route in Google Maps */}
      <a
        href={dayRouteQuery}
        target="_blank"
        rel="noopener noreferrer"
        className="day-connected-route-btn"
        title={`Open Day ${day.day} connected route in Google Maps`}
      >
        <Navigation size={13} /> Open Day {day.day} Route in Google Maps ↗
      </a>
    </div>
  )
}
