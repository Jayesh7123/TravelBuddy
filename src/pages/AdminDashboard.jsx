import { useState, useEffect } from 'react'
import {
  Shield, Users, Plane, DollarSign, Mail, Database, Download, Trash2,
  CheckCircle2, AlertCircle, RefreshCw, Lock, Key, LogOut, Sun, Moon,
  Search, Filter, Calendar, MapPin, Eye, Clock, Check, X, Sparkles,
  Server, ShieldCheck, Activity
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTrips } from '../context/TripContext'
import { useCurrency } from '../context/CurrencyContext'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import './AdminDashboard.css'

export default function AdminDashboard({ theme, toggleTheme }) {
  const {
    user,
    adminEmail,
    logout,
    getAllUsers,
    deleteUser,
    getDatabaseStats,
    resetDatabase,
    getEmailConfig,
    saveEmailConfig,
    sendTestEmail,
    updateProfile
  } = useAuth()

  const { trips } = useTrips()
  const { format } = useCurrency()
  const navigate = useNavigate()

  // Active Admin Navigation Tab: 'overview' | 'users' | 'trips' | 'email' | 'security'
  const [activeTab, setActiveTab] = useState('overview')

  // User Management state
  const [usersList, setUsersList] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'verified' | 'pending'

  // Email Gateway Form
  const [emailForm, setEmailForm] = useState(() => (getEmailConfig ? getEmailConfig() : { serviceId: '', templateId: '', publicKey: '' }))
  const [testEmailAddr, setTestEmailAddr] = useState('')
  const [testSending, setTestSending] = useState(false)

  // Admin Password Change Form
  const [adminNewPass, setAdminNewPass] = useState('')
  const [adminConfPass, setAdminConfPass] = useState('')

  // Load latest users from database on mount & refresh
  const loadUsers = () => {
    if (getAllUsers) {
      setUsersList(getAllUsers())
    }
  }

  useEffect(() => {
    loadUsers()
  }, [])

  // Guard: if somehow a non-admin gets here, kick them back to dashboard
  if (user && user.role !== 'admin') {
    return (
      <div style={{ padding: 40, textAlign: 'center' }}>
        <h2>Access Denied</h2>
        <p>This portal is restricted to root system administrators only.</p>
        <button className="btn btn-primary" onClick={() => navigate('/dashboard')}>Return to Dashboard</button>
      </div>
    )
  }

  // Admin Logout
  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  // Delete User Action (Admin cannot be deleted)
  const handleDeleteUser = (id, name, targetEmail) => {
    if ((targetEmail || '').toLowerCase().trim() === (adminEmail || '').toLowerCase().trim()) {
      toast.error('The Root Administrator account cannot be deleted.')
      return
    }
    if (window.confirm(`Permanently remove user "${name}" (${targetEmail}) from the database?`)) {
      const updated = deleteUser(id)
      setUsersList(updated)
      toast.success(`User "${name}" successfully deleted.`)
    }
  }

  // Export Full Database
  const handleExportDatabase = () => {
    const backupData = {
      exportDate: new Date().toISOString(),
      platform: 'TravelBuddy AI',
      admin: adminEmail,
      totalUsers: usersList.length,
      users: usersList,
      totalTrips: trips.length,
      trips: trips,
    }
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(backupData, null, 2))
    const downloadAnchor = document.createElement('a')
    downloadAnchor.setAttribute('href', dataStr)
    downloadAnchor.setAttribute('download', `travelbuddy_admin_backup_${new Date().toISOString().split('T')[0]}.json`)
    document.body.appendChild(downloadAnchor)
    downloadAnchor.click()
    downloadAnchor.remove()
    toast.success('Complete database snapshot exported! 📁')
  }

  // Save Email Gateway
  const handleSaveEmailConfig = (e) => {
    e.preventDefault()
    saveEmailConfig(emailForm)
    toast.success('EmailJS gateway credentials saved successfully! 📨')
  }

  // Send Live Test Email
  const handleTestEmail = async () => {
    if (!testEmailAddr || !testEmailAddr.includes('@')) {
      toast.error('Please enter a valid recipient email for the test.')
      return
    }
    setTestSending(true)
    saveEmailConfig(emailForm)
    const result = await sendTestEmail(testEmailAddr)
    setTestSending(false)

    if (result.ok) {
      toast.success(result.message, { duration: 6000 })
    } else {
      toast.error(result.error, { duration: 7000 })
    }
  }

  // Change Admin Password
  const handleChangeAdminPassword = (e) => {
    e.preventDefault()
    if (!adminNewPass || adminNewPass.length < 6) {
      toast.error('Password must be at least 6 characters.')
      return
    }
    if (adminNewPass !== adminConfPass) {
      toast.error('Passwords do not match.')
      return
    }
    updateProfile({ password: adminNewPass })
    setAdminNewPass('')
    setAdminConfPass('')
    toast.success('Administrator password updated successfully! 🔒')
  }

  // Compute Live System Metrics
  const totalUsers = usersList.length
  const verifiedUsers = usersList.filter(u => u.isVerified).length
  const pendingUsers = totalUsers - verifiedUsers
  const totalTripsCount = trips.length
  const totalPlatformVolume = trips.reduce((sum, t) => sum + (t.grandTotal || 0), 0)

  // Filtered Users List
  const filteredUsers = usersList.filter(u => {
    const matchesSearch =
      (u.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.mobile || '').includes(searchTerm)

    if (statusFilter === 'verified') return matchesSearch && u.isVerified
    if (statusFilter === 'pending') return matchesSearch && !u.isVerified
    return matchesSearch
  })

  return (
    <div className="admin-root">

      {/* ── TOP ADMIN NAVIGATION BAR ── */}
      <header className="admin-navbar glass">
        <div className="admin-nav-left">
          <div className="admin-logo-mark">
            <Shield size={20} />
          </div>
          <div className="admin-brand-info">
            <span className="admin-brand-title">TravelBuddy<strong> AI</strong></span>
            <span className="admin-brand-badge">ROOT ADMINISTRATOR PORTAL</span>
          </div>
        </div>

        <div className="admin-nav-right">
          <div className="admin-system-health">
            <span className="admin-health-dot" />
            <span>Cloud LLM Active · Database Connected</span>
          </div>

          <button className="btn-icon" onClick={toggleTheme} title="Toggle Dark/Light Mode">
            {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>

          <div className="admin-profile-pill glass">
            <div className="admin-profile-avatar">
              J
            </div>
            <div className="admin-profile-text">
              <span className="admin-profile-name">Jayesh (Admin)</span>
              <span className="admin-profile-email">{user?.email || adminEmail}</span>
            </div>
          </div>

          <button className="btn btn-ghost admin-logout-btn" onClick={handleLogout} title="Sign Out of Administrator Session">
            <LogOut size={14} />
            <span>Sign Out</span>
          </button>
        </div>
      </header>

      {/* ── ADMIN SUBNAV TABS ── */}
      <div className="admin-tabs-bar glass">
        <button
          className={`admin-tab ${activeTab === 'overview' ? 'active' : ''}`}
          onClick={() => setActiveTab('overview')}
        >
          <Activity size={15} />
          <span>Platform Overview</span>
        </button>

        <button
          className={`admin-tab ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => { setActiveTab('users'); loadUsers() }}
        >
          <Users size={15} />
          <span>User Accounts ({totalUsers})</span>
        </button>

        <button
          className={`admin-tab ${activeTab === 'trips' ? 'active' : ''}`}
          onClick={() => setActiveTab('trips')}
        >
          <Plane size={15} />
          <span>Platform Trips ({totalTripsCount})</span>
        </button>

        <button
          className={`admin-tab ${activeTab === 'email' ? 'active' : ''}`}
          onClick={() => setActiveTab('email')}
        >
          <Mail size={15} />
          <span>Email &amp; OTP Gateway</span>
        </button>

        <button
          className={`admin-tab ${activeTab === 'security' ? 'active' : ''}`}
          onClick={() => setActiveTab('security')}
        >
          <ShieldCheck size={15} />
          <span>Security &amp; Maintenance</span>
        </button>
      </div>

      {/* ── TAB 1: PLATFORM OVERVIEW & METRICS ── */}
      {activeTab === 'overview' && (
        <div className="admin-content-pane">
          {/* KPI Stat Cards */}
          <div className="admin-kpi-grid">
            <div className="admin-kpi-card glass">
              <div className="admin-kpi-icon" style={{ background: 'rgba(66,133,255,0.14)', color: '#4285FF' }}>
                <Users size={22} />
              </div>
              <div className="admin-kpi-details">
                <span className="admin-kpi-val">{totalUsers}</span>
                <span className="admin-kpi-label">Registered Accounts</span>
                <span className="admin-kpi-sub">{verifiedUsers} verified, {pendingUsers} pending</span>
              </div>
            </div>

            <div className="admin-kpi-card glass">
              <div className="admin-kpi-icon" style={{ background: 'rgba(16,185,129,0.14)', color: '#10B981' }}>
                <CheckCircle2 size={22} />
              </div>
              <div className="admin-kpi-details">
                <span className="admin-kpi-val">{verifiedUsers}</span>
                <span className="admin-kpi-label">Verified Users</span>
                <span className="admin-kpi-sub">Real OTP Confirmed</span>
              </div>
            </div>

            <div className="admin-kpi-card glass">
              <div className="admin-kpi-icon" style={{ background: 'rgba(139,92,246,0.14)', color: '#8B5CF6' }}>
                <Plane size={22} />
              </div>
              <div className="admin-kpi-details">
                <span className="admin-kpi-val">{totalTripsCount}</span>
                <span className="admin-kpi-label">Total Trips Created</span>
                <span className="admin-kpi-sub">Across all user accounts</span>
              </div>
            </div>

            <div className="admin-kpi-card glass">
              <div className="admin-kpi-icon" style={{ background: 'rgba(53,214,232,0.14)', color: '#35D6E8' }}>
                <DollarSign size={22} />
              </div>
              <div className="admin-kpi-details">
                <span className="admin-kpi-val">{format(totalPlatformVolume)}</span>
                <span className="admin-kpi-label">Platform Estimated Value</span>
                <span className="admin-kpi-sub">Sum of planned budgets</span>
              </div>
            </div>
          </div>

          {/* Quick Overview Two Columns */}
          <div className="admin-grid-2">
            {/* Recent Registrations */}
            <div className="admin-section-box glass">
              <div className="asb-header">
                <h3>👥 Recent User Registrations</h3>
                <button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => setActiveTab('users')}>
                  View All →
                </button>
              </div>
              <div className="admin-user-mini-list">
                {usersList.slice(0, 6).map(u => (
                  <div key={u.id} className="admin-user-mini-row">
                    <div className="aum-avatar" style={{ background: u.avatarColor || '#4285FF' }}>
                      {u.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="aum-info">
                      <div className="aum-name">
                        {u.name}
                        {u.role === 'admin' && <span className="badge badge-violet" style={{ marginLeft: 6, fontSize: 9 }}>ADMIN</span>}
                      </div>
                      <div className="aum-email">{u.email || u.mobile}</div>
                    </div>
                    <span className={`badge ${u.isVerified ? 'badge-cyan' : 'badge-blue'}`} style={{ fontSize: 10 }}>
                      {u.isVerified ? 'Verified ✓' : 'Pending'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Platform Trips Overview */}
            <div className="admin-section-box glass">
              <div className="asb-header">
                <h3>🗺️ Platform Planned Itineraries</h3>
                <button className="btn btn-ghost" style={{ fontSize: 11 }} onClick={() => setActiveTab('trips')}>
                  View All →
                </button>
              </div>
              {trips.length > 0 ? (
                <div className="admin-trips-mini-list">
                  {trips.slice(0, 5).map(t => (
                    <div key={t.id} className="admin-trip-mini-row">
                      <div className="atm-dest">
                        <MapPin size={13} style={{ color: 'var(--accent-blue)', flexShrink: 0 }} />
                        <strong>{t.destination}</strong>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>({t.country})</span>
                      </div>
                      <div className="atm-meta">
                        <span>{t.days} Days · {t.travelers} Travelers</span>
                        <strong style={{ color: 'var(--accent-cyan)' }}>{format(t.grandTotal || 0)}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                  No user itineraries planned yet. When users plan trips, they will appear here.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: USER ACCOUNTS DATABASE ── */}
      {activeTab === 'users' && (
        <div className="admin-content-pane">
          <div className="admin-table-toolbar glass">
            <div className="att-search">
              <Search size={14} className="att-search-icon" />
              <input
                type="text"
                className="att-search-input"
                placeholder="Search users by name, email, or mobile…"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="att-actions">
              <div className="att-filter-group">
                <button
                  className={`att-filter-pill ${statusFilter === 'all' ? 'active' : ''}`}
                  onClick={() => setStatusFilter('all')}
                >
                  All ({totalUsers})
                </button>
                <button
                  className={`att-filter-pill ${statusFilter === 'verified' ? 'active' : ''}`}
                  onClick={() => setStatusFilter('verified')}
                >
                  Verified ({verifiedUsers})
                </button>
                <button
                  className={`att-filter-pill ${statusFilter === 'pending' ? 'active' : ''}`}
                  onClick={() => setStatusFilter('pending')}
                >
                  Pending ({pendingUsers})
                </button>
              </div>

              <button className="btn btn-primary" onClick={handleExportDatabase} style={{ fontSize: 12 }}>
                <Download size={13} /> Export JSON
              </button>
            </div>
          </div>

          <div className="admin-full-table-wrap glass">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>User Account</th>
                  <th>Email ID</th>
                  <th>Mobile Number</th>
                  <th>Role</th>
                  <th>Verification</th>
                  <th>Joined Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.length > 0 ? (
                  filteredUsers.map(u => {
                    const isTargetAdmin = (u.email || '').toLowerCase().trim() === (adminEmail || '').toLowerCase().trim()
                    return (
                      <tr key={u.id} className={isTargetAdmin ? 'admin-tr-highlight' : ''}>
                        <td>
                          <div className="admin-user-cell">
                            <div className="auc-avatar" style={{ background: u.avatarColor || '#4285FF' }}>
                              {u.name?.charAt(0).toUpperCase()}
                            </div>
                            <div className="auc-info">
                              <span className="auc-name">{u.name}</span>
                              {isTargetAdmin && <span className="auc-tag">Root Administrator</span>}
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="auc-mono">{u.email || '—'}</span>
                        </td>
                        <td>
                          <span className="auc-mono">{u.mobile || '—'}</span>
                        </td>
                        <td>
                          <span className={`badge ${u.role === 'admin' ? 'badge-violet' : 'badge-blue'}`}>
                            {u.role === 'admin' ? '🛡️ Administrator' : '✈️ Traveler'}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${u.isVerified ? 'badge-cyan' : 'badge-blue'}`}>
                            {u.isVerified ? 'Verified ✓' : 'Pending OTP'}
                          </span>
                        </td>
                        <td style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : '—'}
                        </td>
                        <td>
                          {!isTargetAdmin ? (
                            <button
                              type="button"
                              className="admin-delete-btn"
                              onClick={() => handleDeleteUser(u.id, u.name, u.email)}
                              title={`Delete user account ${u.name}`}
                            >
                              <Trash2 size={13} />
                              <span>Delete</span>
                            </button>
                          ) : (
                            <span className="admin-protected-badge" title="Protected root administrator">
                              <Lock size={12} /> Protected
                            </span>
                          )}
                        </td>
                      </tr>
                    )
                  })
                ) : (
                  <tr>
                    <td colSpan={7} style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>
                      No user accounts match the current filter criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── TAB 3: PLATFORM TRIPS OVERSIGHT ── */}
      {activeTab === 'trips' && (
        <div className="admin-content-pane">
          <div className="admin-section-box glass">
            <div className="asb-header">
              <div>
                <h3>🗺️ User Trips &amp; Itineraries Ledger</h3>
                <p style={{ fontSize: 12, color: 'var(--text-muted)', margin: '4px 0 0' }}>
                  Live oversight of itineraries planned by users across the system.
                </p>
              </div>
              <span className="badge badge-blue">{trips.length} Total Trips</span>
            </div>

            {trips.length > 0 ? (
              <div className="admin-full-table-wrap" style={{ marginTop: 14 }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Trip ID</th>
                      <th>Destination</th>
                      <th>Country</th>
                      <th>Duration</th>
                      <th>Travelers</th>
                      <th>Status</th>
                      <th>Total Value</th>
                      <th>Date Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {trips.map(t => (
                      <tr key={t.id}>
                        <td><span className="auc-mono">#{t.id}</span></td>
                        <td><strong>{t.destination}</strong></td>
                        <td>{t.country || '—'}</td>
                        <td>{t.days} Days</td>
                        <td>{t.travelers} Pax</td>
                        <td>
                          <span className={`badge ${t.status === 'completed' ? 'badge-cyan' : 'badge-blue'}`}>
                            {t.status || 'upcoming'}
                          </span>
                        </td>
                        <td><strong style={{ color: 'var(--accent-cyan)' }}>{format(t.grandTotal || 0)}</strong></td>
                        <td style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                          {t.savedAt ? new Date(t.savedAt).toLocaleDateString() : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div style={{ padding: 48, textAlign: 'center', color: 'var(--text-muted)' }}>
                <Plane size={36} style={{ opacity: 0.3, marginBottom: 12 }} />
                <h4>No trips recorded yet</h4>
                <p style={{ fontSize: 13, marginTop: 4 }}>When users plan trips on TravelBuddy AI, they will be logged here automatically.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── TAB 4: REAL EMAIL & OTP GATEWAY ── */}
      {activeTab === 'email' && (
        <div className="admin-content-pane">
          <div className="admin-grid-2">
            <div className="admin-section-box glass">
              <div className="asb-header">
                <h3>✉️ Real Email OTP Dispatch Configuration</h3>
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 16 }}>
                Configure your EmailJS keys to send real 6-digit verification OTPs to user email inboxes upon registration (strictly zero OTP shown on screen):
              </p>

              <form onSubmit={handleSaveEmailConfig} className="admin-form-col">
                <div className="admin-form-group">
                  <label className="admin-form-label">EmailJS Service ID</label>
                  <input
                    className="settings-input full-w"
                    type="text"
                    placeholder="e.g. service_xyz123"
                    value={emailForm.serviceId}
                    onChange={e => setEmailForm(f => ({ ...f, serviceId: e.target.value.trim() }))}
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">EmailJS Template ID</label>
                  <input
                    className="settings-input full-w"
                    type="text"
                    placeholder="e.g. template_abc456"
                    value={emailForm.templateId}
                    onChange={e => setEmailForm(f => ({ ...f, templateId: e.target.value.trim() }))}
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">EmailJS Public Key</label>
                  <input
                    className="settings-input full-w"
                    type="text"
                    placeholder="e.g. user_or_public_key_789"
                    value={emailForm.publicKey}
                    onChange={e => setEmailForm(f => ({ ...f, publicKey: e.target.value.trim() }))}
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ marginTop: 6 }}>
                  Save Gateway Configuration
                </button>
              </form>
            </div>

            <div className="admin-section-box glass">
              <div className="asb-header">
                <h3>🧪 Live Delivery Test Tool</h3>
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 16 }}>
                Test your email gateway right now by dispatching a real verification test email to any inbox:
              </p>

              <div className="admin-form-col">
                <div className="admin-form-group">
                  <label className="admin-form-label">Recipient Email Address</label>
                  <input
                    className="settings-input full-w"
                    type="email"
                    placeholder="your-personal@email.com"
                    value={testEmailAddr}
                    onChange={e => setTestEmailAddr(e.target.value)}
                  />
                </div>

                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={handleTestEmail}
                  disabled={testSending}
                >
                  {testSending ? 'Dispatching Live Email…' : 'Send Test Verification Email'}
                </button>

                <div className="admin-gateway-info glass">
                  <strong>🔒 Strict Security Policy Active:</strong>
                  <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>
                    OTPs are delivered exclusively to the user's verified inbox and are never rendered in alerts or client-side UI.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 5: ADMIN SECURITY & MAINTENANCE ── */}
      {activeTab === 'security' && (
        <div className="admin-content-pane">
          <div className="admin-grid-2">
            {/* Administrator Password */}
            <div className="admin-section-box glass">
              <div className="asb-header">
                <h3>🔒 Administrator Password</h3>
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 16 }}>
                Update the password for the root administrator account ({adminEmail}):
              </p>

              <form onSubmit={handleChangeAdminPassword} className="admin-form-col">
                <div className="admin-form-group">
                  <label className="admin-form-label">New Admin Password</label>
                  <input
                    className="settings-input full-w"
                    type="password"
                    placeholder="At least 6 characters"
                    value={adminNewPass}
                    onChange={e => setAdminNewPass(e.target.value)}
                  />
                </div>

                <div className="admin-form-group">
                  <label className="admin-form-label">Confirm New Password</label>
                  <input
                    className="settings-input full-w"
                    type="password"
                    placeholder="Repeat new password"
                    value={adminConfPass}
                    onChange={e => setAdminConfPass(e.target.value)}
                  />
                </div>

                <button type="submit" className="btn btn-primary" style={{ marginTop: 6 }}>
                  Update Administrator Password
                </button>
              </form>
            </div>

            {/* Database Snapshot & Maintenance */}
            <div className="admin-section-box glass">
              <div className="asb-header">
                <h3>📁 Database Operations &amp; Backups</h3>
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginBottom: 16 }}>
                Download complete JSON backups of all registered users and platform itineraries:
              </p>

              <div className="admin-form-col">
                <button type="button" className="btn btn-primary" onClick={handleExportDatabase}>
                  <Download size={14} /> Download Full Database Backup JSON
                </button>

                <div className="admin-gateway-info glass" style={{ marginTop: 12 }}>
                  <ShieldCheck size={16} style={{ color: '#10B981' }} />
                  <div>
                    <strong>Administrator Account Protection:</strong>
                    <p style={{ fontSize: 11.5, color: 'var(--text-muted)', margin: '2px 0 0' }}>
                      Account <code>{adminEmail}</code> is permanently protected in the database engine and cannot be wiped or removed.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
