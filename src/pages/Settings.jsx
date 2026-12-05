import { useState } from 'react'
import {
  UserRound, Bell, Shield, Palette, Globe, Moon, Sun, Check, LogOut, DollarSign,
  Sparkles, Lock, Plane
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useCurrency, CURRENCIES } from '../context/CurrencyContext'
import { useLanguage } from '../context/LanguageContext'
import { LANGUAGES } from '../i18n/translations'
import { useNavigate, Navigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import './Settings.css'

function Toggle({ storageKey, defaultOn }) {
  const [on, setOn] = useState(() => {
    try {
      const saved = localStorage.getItem(`tb-notif-${storageKey}`)
      return saved !== null ? saved === '1' : defaultOn
    } catch {
      return defaultOn
    }
  })
  const handleToggle = () => {
    setOn(v => {
      const next = !v
      try { localStorage.setItem(`tb-notif-${storageKey}`, next ? '1' : '0') } catch {}
      toast.success(`${storageKey} ${next ? 'enabled' : 'disabled'}`)
      return next
    })
  }
  return (
    <button type="button" className={`toggle ${on ? 'on' : 'off'}`} onClick={handleToggle} role="switch" aria-checked={on}>
      <span className="toggle-thumb" />
    </button>
  )
}

const INTEREST_TAGS = [
  '🏖️ Beaches & Islands', '🏛️ Historical & Culture', '🏔️ Mountains & Trekking',
  '🍜 Street Food & Dining', '🛍️ Shopping & Nightlife', '🌿 Nature & Wildlife',
  '🎒 Budget Backpacking', '✨ Luxury & Wellness'
]

export default function Settings({ theme, toggleTheme }) {
  const { user, updateProfile, logout } = useAuth()
  const { currency, setCurrencyCode } = useCurrency()
  const { lang, setLang } = useLanguage()
  const navigate = useNavigate()

  // Profile Form
  const [name, setName]     = useState(user?.name || '')
  const [email, setEmail]   = useState(user?.email || '')
  const [mobile, setMobile] = useState(user?.mobile || '')

  // Password Change Form
  const [newPass, setNewPass]   = useState('')
  const [confPass, setConfPass] = useState('')

  // User Travel Interests (guarantee safe array even if legacy recProfile object exists)
  const [interests, setInterests] = useState(() => {
    if (Array.isArray(user?.interests)) return user.interests
    if (Array.isArray(user?.interests?.list)) return user.interests.list
    return []
  })

  // If Admin account visits /settings, redirect them cleanly to the Administrator Console (after all hooks)
  if (user?.role === 'admin') {
    return <Navigate to="/admin" replace />
  }

  const saveProfile = () => {
    updateProfile({ name, email, mobile, interests })
    toast.success('Profile details saved! ✅')
  }

  const handlePasswordChange = (e) => {
    e.preventDefault()
    if (!newPass || newPass.length < 6) {
      toast.error('New password must be at least 6 characters.')
      return
    }
    if (newPass !== confPass) {
      toast.error('New passwords do not match.')
      return
    }
    updateProfile({ password: newPass })
    setNewPass('')
    setConfPass('')
    toast.success('Password updated successfully! 🔒')
  }

  const toggleInterest = (tag) => {
    setInterests(prev => {
      const list = Array.isArray(prev) ? prev : []
      return list.includes(tag) ? list.filter(t => t !== tag) : [...list, tag]
    })
  }

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="settings-page">
      <div className="settings-layout">
        {/* Left column */}
        <div className="settings-left">

          {/* Profile card */}
          <div className="profile-card glass">
            <div className="profile-avatar-large" style={{ background: user?.avatarColor || '#4285FF' }}>
              <span style={{ fontSize: 28, fontWeight: 800, color: '#fff' }}>
                {user?.name?.charAt(0).toUpperCase() || '?'}
              </span>
            </div>
            <div className="profile-card-info">
              <h3>{user?.name || 'Traveler'}</h3>
              <p>{user?.email || user?.mobile || 'Explorer Account'}</p>
              <span className="badge badge-blue" style={{ marginTop: 6, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Plane size={11} /> Explorer
              </span>
            </div>
          </div>

          {/* Personal Profile Details */}
          <div className="settings-section glass">
            <div className="settings-section-header">
              <UserRound size={16} /><h3>Personal Profile</h3>
            </div>
            <div className="settings-items">
              <div className="settings-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
                <span className="settings-item-label">Full Name</span>
                <input
                  type="text"
                  className="settings-input full-w"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your full name"
                />
              </div>
              <div className="settings-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
                <span className="settings-item-label">Email Address</span>
                <input
                  type="email"
                  className="settings-input full-w"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="your-email@example.com"
                />
              </div>
              <div className="settings-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
                <span className="settings-item-label">Mobile Number</span>
                <input
                  type="tel"
                  className="settings-input full-w"
                  placeholder="+91 9876543210"
                  value={mobile}
                  onChange={e => setMobile(e.target.value)}
                />
              </div>
              <div className="settings-item">
                <span />
                <button className="btn btn-primary" style={{ padding: '8px 20px', fontSize: 13 }} onClick={saveProfile}>
                  Save Changes
                </button>
              </div>
            </div>
          </div>

          {/* Travel Style & Preferences */}
          <div className="settings-section glass">
            <div className="settings-section-header">
              <Sparkles size={16} style={{ color: 'var(--accent-cyan)' }} />
              <h3>Travel Style &amp; Interests</h3>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              Choose your favorite travel styles to customize your AI recommendations:
            </p>
            <div className="interests-tag-grid">
              {INTEREST_TAGS.map(tag => {
                const selected = Array.isArray(interests) && interests.includes(tag)
                return (
                  <button
                    key={tag}
                    type="button"
                    className={`interest-chip ${selected ? 'selected' : ''}`}
                    onClick={() => toggleInterest(tag)}
                  >
                    {tag}
                    {selected && <Check size={12} style={{ marginLeft: 4 }} />}
                  </button>
                )
              })}
            </div>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ alignSelf: 'flex-start', fontSize: 12, marginTop: 4 }}
              onClick={saveProfile}
            >
              Save Preferences
            </button>
          </div>

          {/* Account Security / Password Change */}
          <div className="settings-section glass">
            <div className="settings-section-header">
              <Lock size={16} style={{ color: 'var(--accent-blue)' }} />
              <h3>Security &amp; Password</h3>
            </div>
            <form onSubmit={handlePasswordChange} className="settings-items">
              <div className="settings-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
                <span className="settings-item-label">New Password</span>
                <input
                  type="password"
                  className="settings-input full-w"
                  placeholder="At least 6 characters"
                  value={newPass}
                  onChange={e => setNewPass(e.target.value)}
                />
              </div>
              <div className="settings-item" style={{ flexDirection: 'column', alignItems: 'flex-start', gap: 6 }}>
                <span className="settings-item-label">Confirm New Password</span>
                <input
                  type="password"
                  className="settings-input full-w"
                  placeholder="Repeat new password"
                  value={confPass}
                  onChange={e => setConfPass(e.target.value)}
                />
              </div>
              <div className="settings-item">
                <span />
                <button type="submit" className="btn btn-ghost" style={{ padding: '8px 18px', fontSize: 13 }}>
                  Update Password
                </button>
              </div>
            </form>
          </div>

          {/* Travel Notifications */}
          <div className="settings-section glass">
            <div className="settings-section-header"><Bell size={16} /><h3>Notifications</h3></div>
            <div className="settings-items">
              {[
                { label: 'Trip reminders & countdowns', defaultOn: true },
                { label: 'Personalized AI recommendations', defaultOn: true },
                { label: 'Price drop & flight deals', defaultOn: false },
                { label: 'Weekly travel digest', defaultOn: true },
              ].map(item => (
                <div key={item.label} className="settings-item">
                  <span className="settings-item-label">{item.label}</span>
                  <Toggle storageKey={item.label} defaultOn={item.defaultOn} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="settings-right">
          {/* Appearance */}
          <div className="settings-section glass">
            <div className="settings-section-header"><Palette size={16} /><h3>Appearance</h3></div>
            <div className="theme-cards">
              <button className={`theme-card ${theme === 'dark' ? 'active' : ''}`} onClick={() => theme !== 'dark' && toggleTheme()}>
                <div className="theme-preview dark-preview">
                  <div className="preview-sidebar" /><div className="preview-content"><div className="preview-bar" /><div className="preview-cards"><div className="preview-card" /><div className="preview-card" /></div></div>
                </div>
                <div className="theme-label"><Moon size={14} /> Dark {theme === 'dark' && <Check size={12} className="theme-check" />}</div>
              </button>
              <button className={`theme-card ${theme === 'light' ? 'active' : ''}`} onClick={() => theme !== 'light' && toggleTheme()}>
                <div className="theme-preview light-preview">
                  <div className="preview-sidebar light" /><div className="preview-content light"><div className="preview-bar light" /><div className="preview-cards"><div className="preview-card light" /><div className="preview-card light" /></div></div>
                </div>
                <div className="theme-label"><Sun size={14} /> Light {theme === 'light' && <Check size={12} className="theme-check" />}</div>
              </button>
            </div>
          </div>

          {/* Currency & Region */}
          <div className="settings-section glass">
            <div className="settings-section-header"><DollarSign size={16} /><h3>Currency &amp; Region</h3></div>
            <div className="settings-items">
              <div className="settings-item">
                <span className="settings-item-label">Display Currency</span>
                <select
                  className="settings-select"
                  value={currency}
                  onChange={e => { setCurrencyCode(e.target.value); toast.success('Currency updated!', { icon: '💱' }) }}
                >
                  {Object.entries(CURRENCIES).map(([code, info]) => (
                    <option key={code} value={code}>{info.label}</option>
                  ))}
                </select>
              </div>
              <div className="settings-item">
                <span className="settings-item-label">Language</span>
                <select
                  className="settings-select"
                  value={lang}
                  onChange={e => { setLang(e.target.value); toast.success('Language updated! 🌐') }}
                >
                  {Object.entries(LANGUAGES).map(([code, info]) => (
                    <option key={code} value={code}>{info.flag} {info.nativeName} ({info.label})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Account Actions */}
          <div className="settings-section glass danger-zone">
            <div className="settings-section-header">
              <Shield size={16} style={{ color: '#FF5A5A' }} />
              <h3 style={{ color: '#FF5A5A' }}>Account</h3>
            </div>
            <div className="danger-actions">
              <div className="danger-item">
                <div>
                  <div className="danger-title">Sign Out</div>
                  <div className="danger-desc">Sign out from this device.</div>
                </div>
                <button className="btn btn-ghost danger-btn" onClick={handleLogout}>
                  <LogOut size={13} /> Sign Out
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
