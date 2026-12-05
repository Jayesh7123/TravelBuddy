import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Compass, Plane, Briefcase, MessageCircle, Settings } from 'lucide-react'
import { useLanguage } from '../../context/LanguageContext'
import './MobileBottomNav.css'

export default function MobileBottomNav() {
  const { t } = useLanguage()

  const NAVS = [
    { to: '/dashboard', label: t('dashboard') || 'Home',      icon: LayoutDashboard },
    { to: '/explore',   label: t('explore') || 'Explore',      icon: Compass },
    { to: '/plan',      label: t('planTrip') || 'Plan',        icon: Plane, isFab: true },
    { to: '/trips',     label: t('myTrips') || 'Trips',        icon: Briefcase },
    { to: '/assistant', label: 'AI Chat',                      icon: MessageCircle },
    { to: '/settings',  label: t('settings') || 'Settings',    icon: Settings },
  ]

  return (
    <nav className="mobile-bottom-nav glass" aria-label="Mobile Navigation">
      {NAVS.map(({ to, label, icon: Icon, isFab }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `mbn-item ${isActive ? 'active' : ''} ${isFab ? 'mbn-fab' : ''}`
          }
        >
          <div className="mbn-icon-box">
            <Icon size={isFab ? 22 : 20} strokeWidth={isFab ? 2.2 : 1.9} />
          </div>
          <span className="mbn-label">{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
