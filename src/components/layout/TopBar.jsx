import { Search, Bell, Sun, Moon, ChevronDown, LogOut, Smartphone, Monitor, Settings as SettingsIcon, Languages } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useLocation, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import { useTrips } from '../../context/TripContext'
import TravelerPhrasebookModal from '../nlp/TravelerPhrasebookModal'
import './TopBar.css'

export default function TopBar({ theme, toggleTheme }) {
  const location  = useLocation()
  const navigate  = useNavigate()
  const { user, logout } = useAuth()
  const { t } = useLanguage()
  const { trips } = useTrips()
  const [showProfile, setShowProfile] = useState(false)
  const [showNotifs, setShowNotifs] = useState(false)
  const [notifRead, setNotifRead] = useState(false)
  const [topSearch, setTopSearch] = useState('')
  const [showPhrasebook, setShowPhrasebook] = useState(false)
  const [mobileView, setMobileView]   = useState(() => localStorage.getItem('tb-mobileview') === '1')
  const profileRef = useRef(null)
  const notifRef = useRef(null)

  const PAGE_TITLES = {
    '/dashboard':       t('dashboard'),
    '/assistant':       t('aiAssistant'),
    '/explore':         t('explore'),
    '/plan':            t('planTrip'),
    '/trips':           t('myTrips'),
    '/favorites':       t('favorites'),
    '/recommendations': t('recommendations'),
    '/settings':        t('settings'),
  }
  const pageTitle = PAGE_TITLES[location.pathname] || 'TravelBuddy AI'

  // Apply / remove mobile-view class on body
  useEffect(() => {
    if (mobileView) {
      document.body.classList.add('mobile-view')
      localStorage.setItem('tb-mobileview', '1')
    } else {
      document.body.classList.remove('mobile-view')
      localStorage.setItem('tb-mobileview', '0')
    }
  }, [mobileView])

  useEffect(() => {
    const handler = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false)
      if (notifRef.current && !notifRef.current.contains(e.target)) setShowNotifs(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const handleTopSearch = (e) => {
    e.preventDefault()
    const q = topSearch.trim()
    navigate('/explore', { state: { initialSearch: q } })
  }

  const upcomingCount = trips.filter(tr => tr.status === 'upcoming').length
  const handleLogout = () => { logout(); navigate('/login', { replace: true }) }
  const initials = user?.name ? user.name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() : '?'

  return (
    <header className="topbar">
      <div className="topbar-left">
        <span className="topbar-title">{pageTitle}</span>
      </div>

      <form className="topbar-search" onSubmit={handleTopSearch}>
        <Search size={15} className="search-icon" />
        <input
          className="search-input"
          placeholder="Search destinations, trips… (Press Enter)"
          value={topSearch}
          onChange={e => setTopSearch(e.target.value)}
        />
      </form>

      <div className="topbar-actions">
        {/* Mobile layout toggle */}
        <button
          className={`btn-icon mobile-toggle-btn ${mobileView ? 'active' : ''}`}
          onClick={() => setMobileView(v => !v)}
          title={mobileView ? 'Switch to Desktop layout' : 'Switch to Mobile layout'}
        >
          {mobileView ? <Monitor size={17} /> : <Smartphone size={17} />}
        </button>

        <div className="notif-wrapper" ref={notifRef}>
          <button
            className="btn-icon notification-btn"
            title="Notifications"
            onClick={() => setShowNotifs(s => !s)}
          >
            <Bell size={17} />
            {!notifRead && <span className="notif-dot" />}
          </button>

          {showNotifs && (
            <div className="notif-dropdown glass">
              <div className="notif-header">
                <strong>Notifications</strong>
                <button
                  type="button"
                  className="notif-mark-read"
                  onClick={() => setNotifRead(true)}
                >
                  Mark all read
                </button>
              </div>
              <div className="notif-list">
                <div className="notif-item" onClick={() => { setShowNotifs(false); navigate('/trips') }}>
                  <span className="notif-badge">🧳</span>
                  <div>
                    <div className="notif-title">
                      {upcomingCount > 0 ? `${upcomingCount} upcoming trip${upcomingCount > 1 ? 's' : ''} saved` : 'No upcoming trips yet'}
                    </div>
                    <div className="notif-sub">
                      {upcomingCount > 0 ? 'Tap to view your itineraries & weather.' : 'Plan your first journey in Trip Planner.'}
                    </div>
                  </div>
                </div>
                <div className="notif-item" onClick={() => { setShowNotifs(false); setShowPhrasebook(true) }}>
                  <span className="notif-badge">🌐</span>
                  <div>
                    <div className="notif-title">Neural Language Guide Ready</div>
                    <div className="notif-sub">Real-time translations &amp; audio for 20+ languages.</div>
                  </div>
                </div>
                <div className="notif-item" onClick={() => { setShowNotifs(false); navigate('/recommendations') }}>
                  <span className="notif-badge">✨</span>
                  <div>
                    <div className="notif-title">Personalized Destination Quiz</div>
                    <div className="notif-sub">Get AI-matched spots for your budget &amp; climate.</div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <button className="btn-icon theme-btn" onClick={toggleTheme} title="Toggle theme">
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>

        {/* Multilingual Travel Phrasebook (Dietary, Transit & Emergency Audio) */}
        <button
          className="btn-icon phrasebook-nav-btn"
          onClick={() => setShowPhrasebook(true)}
          title="Multilingual Travel Phrasebook & Voice Translator (Dietary, Transit & Emergency)"
        >
          <Languages size={17} />
        </button>

        {/* Direct Settings shortcut button */}
        <button
          className={`btn-icon ${location.pathname === '/settings' ? 'active' : ''}`}
          onClick={() => navigate('/settings')}
          title="Account Settings"
          style={location.pathname === '/settings' ? { color: 'var(--accent-cyan)', background: 'rgba(53,214,232,0.14)' } : {}}
        >
          <SettingsIcon size={17} />
        </button>

        <div className="profile-wrapper" ref={profileRef}>
          <button className="profile-btn" onClick={() => setShowProfile(s => !s)}>
            <div className="avatar avatar-initials" style={{ background: user?.avatarColor || '#4285FF' }}>
              {initials}
            </div>
            <div className="profile-info">
              <span className="profile-name">{user?.name || 'Traveller'}</span>
              <span className="profile-role">
                Explorer
              </span>
            </div>
            <ChevronDown size={14} className={`profile-chevron ${showProfile ? 'open' : ''}`} />
          </button>

          {showProfile && (
            <div className="profile-dropdown glass">
              <div className="dropdown-header">
                <div className="dropdown-avatar" style={{ background: user?.avatarColor || '#4285FF' }}>
                  {initials}
                </div>
                <div>
                  <div className="dropdown-name">{user?.name}</div>
                  <div className="dropdown-email">{user?.email || user?.mobile}</div>
                </div>
              </div>
              <div className="dropdown-divider" />
              <Link to="/settings"        className="dropdown-item" onClick={() => setShowProfile(false)}>⚙️ Account Settings</Link>
              <button
                className="dropdown-item"
                style={{ textAlign: 'left', background: 'none', border: 'none', width: '100%', cursor: 'pointer' }}
                onClick={() => { setShowProfile(false); setShowPhrasebook(true) }}
              >
                🌐 Traveler Phrasebook &amp; Voice
              </button>
              <Link to="/trips"           className="dropdown-item" onClick={() => setShowProfile(false)}>🧳 My Trips</Link>
              <Link to="/favorites"       className="dropdown-item" onClick={() => setShowProfile(false)}>❤️ Saved Places</Link>
              <Link to="/recommendations" className="dropdown-item" onClick={() => setShowProfile(false)}>✨ Recommendations</Link>
              <div className="dropdown-divider" />
              <button className="dropdown-item dropdown-signout" onClick={handleLogout}>
                <LogOut size={13} /> Sign Out
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Multilingual Traveler NLP Phrasebook Modal */}
      {showPhrasebook && (
        <TravelerPhrasebookModal onClose={() => setShowPhrasebook(false)} />
      )}
    </header>
  )
}
