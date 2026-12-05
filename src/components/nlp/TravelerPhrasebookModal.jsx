import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { X, Volume2, Globe, Sparkles, Search, Languages, Wand2, Loader2, ArrowRight } from 'lucide-react'
import {
  TRAVELER_PHRASEBOOK,
  LANGUAGE_META,
  speakPhrase,
  translateTravelerText
} from '../../services/nlpService'
import toast from 'react-hot-toast'
import './TravelerPhrasebookModal.css'

const SUGGESTED_QUERIES = [
  'we have only 1000',
  'Is this pure vegetarian?',
  'Where is the nearest train station?',
  'Please call a doctor urgently',
  'How much is the taxi ride?',
  'Thank you very much'
]

export default function TravelerPhrasebookModal({ onClose, initialLang }) {
  const languages = Object.keys(TRAVELER_PHRASEBOOK)
  const [selectedLang, setSelectedLang] = useState(() => {
    if (initialLang && (TRAVELER_PHRASEBOOK[initialLang] || LANGUAGE_META[initialLang])) return initialLang
    return 'Japanese'
  })
  const [selectedCat, setSelectedCat] = useState('All')
  const [search, setSearch] = useState('')
  const [speakingIdx, setSpeakingIdx] = useState(null)

  // Custom translation state
  const [customInput, setCustomInput] = useState('')
  const [customResult, setCustomResult] = useState(null)
  const [isTranslating, setIsTranslating] = useState(false)
  const debounceTimerRef = useRef(null)

  // Keep selectedLang updated if initialLang changes
  useEffect(() => {
    if (initialLang && (TRAVELER_PHRASEBOOK[initialLang] || LANGUAGE_META[initialLang])) {
      setSelectedLang(initialLang)
    }
  }, [initialLang])

  const langData = TRAVELER_PHRASEBOOK[selectedLang] || TRAVELER_PHRASEBOOK['Japanese']
  const langMeta = LANGUAGE_META[selectedLang] || { code: 'ja', name: selectedLang, flag: '🇯🇵', ttsLang: 'ja-JP' }
  const categories = ['All', 'Dietary & Vegetarian', 'Transit & Directions', 'Emergency & Safety', 'Courtesy']

  // Close on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  // Perform async translation
  const executeTranslation = async (text, targetLanguage) => {
    const clean = (text || '').trim()
    if (!clean) {
      setCustomResult(null)
      setIsTranslating(false)
      return
    }

    setIsTranslating(true)
    try {
      const res = await translateTravelerText(clean, targetLanguage)
      setCustomResult(res)
    } catch (err) {
      console.error('Translation error:', err)
      toast.error('Translation failed. Please try again.')
    } finally {
      setIsTranslating(false)
    }
  }

  // Handle language switch
  const handleSelectLanguage = (langKey) => {
    setSelectedLang(langKey)
    if (customInput.trim()) {
      executeTranslation(customInput, langKey)
    }
  }

  // Handle custom input change with debouncing
  const handleInputChange = (e) => {
    const val = e.target.value
    setCustomInput(val)

    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    if (!val.trim()) {
      setCustomResult(null)
      setIsTranslating(false)
      return
    }

    // Auto-translate after 450ms of paused typing
    debounceTimerRef.current = setTimeout(() => {
      executeTranslation(val, selectedLang)
    }, 450)
  }

  const handleTranslateCustom = (e) => {
    if (e) e.preventDefault()
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
    if (!customInput.trim()) return
    executeTranslation(customInput, selectedLang)
  }

  const handleApplySuggestion = (query) => {
    setCustomInput(query)
    executeTranslation(query, selectedLang)
  }

  const filteredPhrases = (langData.phrases || []).filter(p => {
    const matchCat = selectedCat === 'All' || p.category.includes(selectedCat) || selectedCat.includes(p.category)
    const matchSearch =
      p.en.toLowerCase().includes(search.toLowerCase()) ||
      p.phonetic.toLowerCase().includes(search.toLowerCase()) ||
      p.native.toLowerCase().includes(search.toLowerCase())
    return matchCat && matchSearch
  })

  const handleSpeak = (phrase, idx) => {
    setSpeakingIdx(idx)
    const res = speakPhrase(phrase.native, phrase.ttsLang || langData.ttsLang)
    if (!res.ok) {
      toast.error(res.error)
    }
    setTimeout(() => setSpeakingIdx(null), 2500)
  }

  return createPortal(
    <div className="tpm-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="tpm-modal glass" onClick={e => e.stopPropagation()}>
        {/* Pinned Header */}
        <div className="tpm-header">
          <div className="tpm-title-wrap">
            <div className="tpm-badge">
              <Globe size={13} />
              <span>Multilingual Travel Translator &amp; Voice Guide</span>
            </div>
            <h2>{langData.flag} {langData.name} Travel Guide &amp; Translator</h2>
            <p className="tpm-sub">
              Translate any word or sentence both ways (English ↔ {langData.name}), plus essential dining, emergency &amp; transit phrases with audio pronunciation.
            </p>
          </div>
          <button className="tpm-close-btn" onClick={onClose} title="Exit / Close (Esc)">
            <X size={20} />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="tpm-body">
          {/* Language Selector Bar (Wrap layout - never cuts off Hindi or any language) */}
          <div className="tpm-lang-bar-wrap">
            <div className="tpm-lang-label">
              <Languages size={13} />
              <span>Select Destination Language:</span>
            </div>
            <div className="tpm-lang-bar">
              {languages.map(langKey => {
                const l = TRAVELER_PHRASEBOOK[langKey]
                const meta = LANGUAGE_META[langKey] || {}
                const isSelected = selectedLang === langKey
                return (
                  <button
                    key={langKey}
                    type="button"
                    className={`tpm-lang-tab ${isSelected ? 'active' : ''}`}
                    onClick={() => handleSelectLanguage(langKey)}
                  >
                    <span className="tpm-lang-flag">{l.flag}</span>
                    <span className="tpm-lang-name">{l.name}</span>
                    {meta.code && <span className="tpm-lang-code">{meta.code.toUpperCase()}</span>}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Instant Custom Phrase Translator Box */}
          <div className="tpm-custom-box">
            <div className="tpm-custom-head">
              <div className="tpm-custom-title">
                <Wand2 size={15} color="#35D6E8" />
                <span>Translate Any Sentence (English ↔ <strong>{langData.name}</strong>)</span>
              </div>
              <span className="tpm-live-badge">● Two-Way Ready</span>
            </div>

            <form onSubmit={handleTranslateCustom} className="tpm-custom-input-row">
              <input
                type="text"
                className="tpm-custom-input"
                placeholder={`Type English OR paste ${langData.name} text to translate...`}
                value={customInput}
                onChange={handleInputChange}
                autoFocus
              />
              <button
                type="submit"
                className="btn btn-primary tpm-translate-btn"
                disabled={isTranslating}
              >
                {isTranslating ? (
                  <>
                    <Loader2 size={14} className="loading-spin" /> Translating…
                  </>
                ) : (
                  <>
                    Translate <ArrowRight size={14} />
                  </>
                )}
              </button>
            </form>

            {/* Suggested One-Click Queries */}
            <div className="tpm-suggest-row">
              <span className="tpm-suggest-label">Try asking:</span>
              <div className="tpm-suggest-chips">
                {SUGGESTED_QUERIES.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="tpm-suggest-chip"
                    onClick={() => handleApplySuggestion(q)}
                  >
                    "{q}"
                  </button>
                ))}
              </div>
            </div>

            {/* Translation Result Card */}
            {isTranslating && !customResult && (
              <div className="tpm-translating-state">
                <Loader2 size={18} className="loading-spin" color="#35D6E8" />
                <span>Translating "{customInput}" into {langData.name}…</span>
              </div>
            )}

            {customResult && (
              <div className="tpm-custom-result">
                <div className="tpm-card-top">
                  <div className="tpm-result-meta-tags">
                    <span className="tpm-phrase-cat-badge">
                      {customResult.reverseMode ? 'Translated to English' : 'Instant Translation'}
                    </span>
                    <span className="tpm-source-tag">{customResult.source || 'Live Translation'}</span>
                  </div>
                  <button
                    type="button"
                    className={`tpm-speak-btn ${speakingIdx === 'custom' ? 'speaking' : ''}`}
                    onClick={() => handleSpeak(customResult, 'custom')}
                    title="Play voice audio pronunciation"
                  >
                    <Volume2 size={16} />
                    <span>{speakingIdx === 'custom' ? 'Playing...' : 'Pronounce Audio'}</span>
                  </button>
                </div>

                {/* 1. Input Text */}
                <div className="tpm-phrase-en-box">
                  <span className="tpm-phrase-en-label">{customResult.reverseMode ? 'Original Text:' : 'English Input:'}</span>
                  <span className="tpm-phrase-en">"{customResult.en}"</span>
                </div>

                {/* 2. Target Translation */}
                <div className="tpm-phrase-native-box">
                  <div className="tpm-native-title-row">
                    <span className="tpm-phrase-native-label">
                      {customResult.reverseMode ? 'English Meaning (EN):' : `${langData.name} (${langMeta.code?.toUpperCase()}):`}
                    </span>
                    <span className="tpm-script-chip">{customResult.reverseMode ? 'English' : (langMeta.script || 'Local Script')}</span>
                  </div>
                  <div className="tpm-phrase-native">{customResult.native}</div>
                </div>

                {/* 3. English Sentence / Pronunciation */}
                {!customResult.reverseMode && (
                  <div className="tpm-english-sentence-box">
                    <span className="tpm-english-sentence-label">
                      🗣️ How to Read / Say in English Letters:
                    </span>
                    <div className="tpm-english-sentence">
                      "{customResult.englishSentence || customResult.phonetic || customResult.native}"
                    </div>
                  </div>
                )}

                {/* 4. Word-by-Word Key Vocabulary */}
                {customResult.wordBreakdown && customResult.wordBreakdown.length > 0 && (
                  <div className="tpm-word-breakdown">
                    <span className="tpm-word-breakdown-label">Key Words:</span>
                    <div className="tpm-word-chips">
                      {customResult.wordBreakdown.map((wb, i) => (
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

          {/* Category & Search Filter */}
          <div className="tpm-filter-row">
            <div className="tpm-cat-list">
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  className={`tpm-cat-pill ${selectedCat === cat ? 'active' : ''}`}
                  onClick={() => setSelectedCat(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="tpm-search-wrap">
              <Search size={14} className="tpm-search-icon" />
              <input
                type="text"
                className="tpm-search-input"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Filter curated phrases (vegetarian, doctor, taxi)..."
              />
            </div>
          </div>

          {/* Phrases List */}
          <div className="tpm-phrases-list">
            {filteredPhrases.length > 0 ? (
              filteredPhrases.map((phrase, idx) => (
                <div key={idx} className="tpm-phrase-card">
                  <div className="tpm-card-top">
                    <span className="tpm-phrase-cat-badge">{phrase.category}</span>
                    <button
                      type="button"
                      className={`tpm-speak-btn ${speakingIdx === idx ? 'speaking' : ''}`}
                      onClick={() => handleSpeak(phrase, idx)}
                      title="Listen audio pronunciation"
                    >
                      <Volume2 size={16} />
                      <span>{speakingIdx === idx ? 'Playing...' : 'Pronounce'}</span>
                    </button>
                  </div>

                  <div className="tpm-phrase-en">{phrase.en}</div>
                  <div className="tpm-phrase-native">{phrase.native}</div>
                  <div className="tpm-phrase-phonetic">
                    <span className="tpm-phonetic-tag">Say:</span> "{phrase.phonetic}"
                  </div>
                </div>
              ))
            ) : (
              <div className="tpm-empty">
                <p>No matching phrases found for "{search}".</p>
              </div>
            )}
          </div>
        </div>

        {/* Pinned Footer with Prominent Exit Button */}
        <div className="tpm-footer">
          <div className="tpm-footer-hint">
            Tip: Press <kbd>Esc</kbd> or click outside to close
          </div>
          <button type="button" className="btn btn-ghost tpm-exit-btn" onClick={onClose}>
            <X size={16} /> Exit Phrasebook
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}
