import { useState, useEffect } from 'react'
import { Sparkles, ArrowRight, Wand2, Check } from 'lucide-react'
import VoiceInputButton from './VoiceInputButton'
import { parseTripPrompt } from '../../services/nlpService'
import './NaturalLanguageTripInput.css'

const SAMPLE_PROMPTS = [
  '4-day budget trip to Goa for 2 under 20k with beaches & seafood',
  '5 days trekking in Ladakh in June under 25000',
  '7 days romantic honeymoon in Switzerland with scenic trains',
  '3 days historic tour of Rome with delicious pasta & culture',
  'Weekend relaxing getaway in Kerala for family of 4'
]

export default function NaturalLanguageTripInput({ onApply }) {
  const [prompt, setPrompt] = useState('')
  const [parsed, setParsed] = useState(null)

  useEffect(() => {
    if (prompt.trim().length > 3) {
      const result = parseTripPrompt(prompt)
      setParsed(result)
    } else {
      setParsed(null)
    }
  }, [prompt])

  const handleVoiceTranscript = (text) => {
    setPrompt(text)
  }

  const handleSampleClick = (sample) => {
    setPrompt(sample)
  }

  const handleApplyClick = () => {
    if (!parsed || !onApply) return
    onApply(parsed)
  }

  return (
    <div className="nlp-trip-box glass">
      <div className="nlp-header">
        <div className="nlp-title-wrap">
          <div className="nlp-sparkle-badge">
            <Wand2 size={13} />
            <span>Smart Trip Planner</span>
          </div>
          <p className="nlp-subtitle">
            Describe your ideal trip in plain English or voice — destination, duration, budget &amp; style are filled in automatically.
          </p>
        </div>
      </div>

      <div className="nlp-input-row">
        <div className="nlp-input-container">
          <Sparkles size={16} className="nlp-input-icon" />
          <input
            type="text"
            className="nlp-input"
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="e.g. Plan a 4-day budget trip to Goa for 2 under 20k with beaches & seafood..."
          />
          <VoiceInputButton onTranscript={handleVoiceTranscript} />
        </div>

        {parsed && parsed.destination && (
          <button className="btn btn-primary nlp-apply-btn" onClick={handleApplyClick}>
            <span>Generate Itinerary</span>
            <ArrowRight size={15} />
          </button>
        )}
      </div>

      {/* Live Detected Trip Preferences */}
      {parsed && parsed.extractedChips && parsed.extractedChips.length > 0 && (
        <div className="nlp-chips-container">
          <span className="nlp-chips-label">Detected Trip Details:</span>
          <div className="nlp-chips-list">
            {parsed.extractedChips.map((chip, idx) => (
              <span key={idx} className={`nlp-chip nlp-chip-${chip.type}`}>
                {chip.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Quick Example Prompt Pills */}
      <div className="nlp-samples-row">
        <span className="nlp-samples-label">Try asking:</span>
        <div className="nlp-samples-list">
          {SAMPLE_PROMPTS.map((sp, idx) => (
            <button
              key={idx}
              type="button"
              className="nlp-sample-pill"
              onClick={() => handleSampleClick(sp)}
            >
              "{sp}"
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
