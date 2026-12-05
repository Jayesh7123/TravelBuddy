import { NavLink, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard, MessageCircle, Compass,
  Briefcase, Heart, Settings, Plane,
  ChevronLeft, ChevronRight, Sparkles, LogOut, Shield
} from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import Logo from '../ui/Logo'
import './Sidebar.css'

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, logout } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()

  const NAV_ITEMS = [
    { to: '/dashboard',       label: t('dashboard'),       icon: LayoutDashboard },
    { to: '/assistant',       label: t('aiAssistant'),     icon: MessageCircle },
    { to: '/explore',         label: t('explore'),         icon: Compass },
    { to: '/plan',            label: t('planTrip'),        icon: Plane },
    { to: '/trips',           label: t('myTrips'),         icon: Briefcase },
    { to: '/favorites',       label: t('favorites'),       icon: Heart },
    { to: '/recommendations', label: t('recommendations'), icon: Sparkles },
  ]

  const BOTTOM_ITEMS = [
    { to: '/settings', label: t('settings'), icon: Settings },
  ]

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        <Logo compact={collapsed} />
        <button
          className="sidebar-toggle btn-icon"
          onClick={() => setCollapsed(c => !c)}
          title={collapsed ? 'Expand' : 'Collapse'}
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-group">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              title={label}
            >
              <Icon size={18} strokeWidth={1.8} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </div>

        <div className="nav-group nav-bottom">
          {BOTTOM_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              title={label}
            >
              <Icon size={18} strokeWidth={1.8} />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}

          {!collapsed && user && (
            <div className="sidebar-user-mini">
              <div
                className="sidebar-user-avatar"
                style={{ background: user.avatarColor || '#4285FF' }}
              >
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div className="sidebar-user-info">
                <div className="sidebar-user-name">{user.name}</div>
                <div className="sidebar-user-email">{user.email}</div>
              </div>
              <button className="sidebar-logout-btn" onClick={handleLogout} title="Sign out">
                <LogOut size={14} />
              </button>
            </div>
          )}
          {collapsed && (
            <button className="nav-item" onClick={handleLogout} title="Sign out">
              <LogOut size={18} strokeWidth={1.8} />
            </button>
          )}
        </div>
      </nav>
    </aside>
  )
}
