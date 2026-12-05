import { useMemo, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X, Star, ShieldCheck, ThumbsUp, Sparkles, CheckCircle2, AlertTriangle, MessageSquare } from 'lucide-react'
import { analyzeReviewSentiment } from '../../services/nlpService'
import './ReviewSentimentModal.css'

export default function ReviewSentimentModal({ placeName, country, onClose }) {
  const analysis = useMemo(() => {
    return analyzeReviewSentiment(placeName)
  }, [placeName])

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  if (!placeName) return null

  return createPortal(
    <div className="rsm-overlay" onClick={onClose} role="dialog" aria-modal="true">
      <div className="rsm-modal glass" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="rsm-header">
          <div className="rsm-title-wrap">
            <div className="rsm-badge">
              <Sparkles size={13} />
              <span>Traveler Review Insights</span>
            </div>
            <h2>{placeName} {country ? `· ${country}` : ''}</h2>
            <p className="rsm-sub">
              Based on {analysis.totalReviewsAnalyzed.toLocaleString()}+ verified traveler experiences.
            </p>
          </div>
          <button className="rsm-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {/* Overall Score Card */}
        <div className="rsm-score-banner">
          <div className="rsm-score-left">
            <div className="rsm-score-circle">
              <span className="rsm-score-num">{analysis.overallScore}%</span>
              <span className="rsm-score-label">Positive</span>
            </div>
            <div className="rsm-score-info">
              <div className="rsm-stars">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={15} fill="#FBBF24" color="#FBBF24" />
                ))}
                <span className="rsm-rating-text">{analysis.starRating || '4.6'} / 5.0 Rating</span>
              </div>
              <span className="rsm-sentiment-desc">
                Strong traveler satisfaction across hospitality, safety, local dining &amp; value.
              </span>
            </div>
          </div>
          <div className="rsm-badge-pill">
            <ShieldCheck size={14} /> Verified Traveler Summary
          </div>
        </div>

        {/* Category Progress Bars */}
        <div className="rsm-aspects-section">
          <h3>📊 Category Breakdown</h3>
          <div className="rsm-aspects-grid">
            {analysis.aspects.map(aspect => (
              <div key={aspect.key} className="rsm-aspect-card">
                <div className="rsm-aspect-head">
                  <span className="rsm-aspect-title">
                    {aspect.icon} {aspect.label}
                  </span>
                  <span className="rsm-aspect-pct">{aspect.score}% ({aspect.status})</span>
                </div>
                <div className="rsm-progress-track">
                  <div
                    className="rsm-progress-fill"
                    style={{
                      width: `${aspect.score}%`,
                      background: aspect.score >= 90
                        ? 'linear-gradient(90deg, #10B981, #34D399)'
                        : 'linear-gradient(90deg, #3B82F6, #60A5FA)'
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI TL;DR Highlights & Tips */}
        <div className="rsm-tldr-grid">
          <div className="rsm-tldr-box positive">
            <h4><ThumbsUp size={14} /> What Travelers Love</h4>
            <ul>
              {analysis.highlights.map((h, i) => (
                <li key={i}>
                  <CheckCircle2 size={13} className="rsm-bullet-icon" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rsm-tldr-box tips">
            <h4><AlertTriangle size={14} /> Traveler Tips &amp; Things to Know</h4>
            <ul>
              {analysis.tips.map((t, i) => (
                <li key={i}>
                  <span className="rsm-bullet-dot" />
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Verified Sample Reviews */}
        {analysis.verifiedReviews.length > 0 && (
          <div className="rsm-reviews-section">
            <h4><MessageSquare size={14} /> Verified Google Reviews Snippets</h4>
            <div className="rsm-reviews-list">
              {analysis.verifiedReviews.slice(0, 3).map((rev, i) => (
                <div key={i} className="rsm-review-card">
                  <div className="rsm-rev-header">
                    <span className="rsm-rev-name">{rev.name}</span>
                    <span className="badge badge-cyan" style={{ fontSize: 10 }}>★ {rev.rating}</span>
                  </div>
                  <p className="rsm-rev-snippet">"{rev.reviewSnippet}"</p>
                  <span className="rsm-rev-author">{rev.reviewer}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>,
    document.body
  )
}
