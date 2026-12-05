import './Logo.css'

export default function Logo({ compact = false }) {
  return (
    <div className={`logo-wrap ${compact ? 'compact' : ''}`}>
      <div className="logo-icon">
        <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg" width="36" height="36">
          <defs>
            <linearGradient id="logoGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#4285FF" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
            <linearGradient id="pinGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#35D6E8" />
              <stop offset="100%" stopColor="#4285FF" />
            </linearGradient>
          </defs>
          <rect width="36" height="36" rx="10" fill="url(#logoGrad)" />
          {/* Pin body */}
          <path
            d="M18 6C13.582 6 10 9.582 10 14c0 6.075 8 16 8 16s8-9.925 8-16c0-4.418-3.582-8-8-8z"
            fill="url(#pinGrad)"
            opacity="0.95"
          />
          {/* Pin center dot */}
          <circle cx="18" cy="14" r="3" fill="white" />
          {/* Airplane / flight path */}
          <path
            d="M11.5 12.5 L24.5 10 L22.5 14.5 L11.5 12.5Z"
            fill="white"
            opacity="0.80"
          />
          {/* Sparkle dot */}
          <circle cx="27" cy="9" r="1.5" fill="#35D6E8" opacity="0.9" />
        </svg>
      </div>
      {!compact && (
        <div className="logo-text">
          <span className="logo-brand">TravelBuddy</span>
          <span className="logo-ai">AI</span>
        </div>
      )}
    </div>
  )
}
