import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  Plane, MapPin, Sparkles, Eye, EyeOff, Mail, Lock, User,
  ArrowRight, Phone, CheckCircle2, Shield, Send, Key, RefreshCw
} from 'lucide-react'
import toast from 'react-hot-toast'
import './Login.css'

const TRAVEL_FACTS = [
  { emoji: '🌍', stat: '195', label: 'Countries' },
  { emoji: '✈️', stat: '40K+', label: 'Airports' },
  { emoji: '🏝️', stat: '10K+', label: 'Islands' },
  { emoji: '🗺️', stat: '310+', label: 'Destinations' },
]

const DESTINATION_TAGS = [
  'Japan 🇯🇵', 'Maldives 🇲🇻', 'Santorini 🇬🇷', 'Bali 🇮🇩',
  'Goa 🇮🇳', 'Paris 🇫🇷', 'New York 🇺🇸', 'Ladakh 🏔️',
  'Dubai 🇦🇪', 'Thailand 🇹🇭',
]

export default function Login() {
  const {
    user,
    login,
    initiateRegistration,
    completeOtpRegistration,
    resendOtp,
  } = useAuth()
  const navigate = useNavigate()

  // 'login' | 'register' | 'otp_verify'
  const [tab, setTab] = useState('login')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [infoMsg, setInfoMsg] = useState('')

  // Sign In Form
  const [loginId, setLoginId] = useState('')
  const [loginPass, setLoginPass] = useState('')

  // Register Form
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    confirm: '',
  })

  // OTP Verification state (Strict: No OTP shown on screen)
  const [otpCode, setOtpCode] = useState('')
  const [pendingEmail, setPendingEmail] = useState('')
  const [resendTimer, setResendTimer] = useState(0)

  const otpInputRef = useRef(null)

  // Resend Countdown Timer
  useEffect(() => {
    let interval = null
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer(t => t - 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [resendTimer])

  // Focus OTP input when switching to OTP verification
  useEffect(() => {
    if (tab === 'otp_verify') {
      setTimeout(() => otpInputRef.current?.focus(), 150)
    }
  }, [tab])

  // Redirect if already logged in (must be after all hooks)
  if (user) {
    if (user.role === 'admin') return <Navigate to="/admin" replace />
    return <Navigate to="/dashboard" replace />
  }

  const setReg = (k) => (e) => {
    setRegForm(f => ({ ...f, [k]: e.target.value }))
    setError('')
  }

  // ── 1. SIGN IN SUBMIT ──
  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfoMsg('')

    if (!loginId.trim()) return setError('Please enter your email or mobile number.')
    if (!loginPass) return setError('Please enter your password.')

    setLoading(true)
    await new Promise(r => setTimeout(r, 400))

    const result = login(loginId, loginPass)
    if (!result.ok) {
      setError(result.msg)
      setLoading(false)
      return
    }

    toast.success(`Welcome back, ${result.user?.name || 'Traveler'}! 👋`, { duration: 3000 })
    if (result.user?.role === 'admin') {
      navigate('/admin', { replace: true })
    } else {
      navigate('/dashboard', { replace: true })
    }
    setLoading(false)
  }

  // ── 2. REGISTER SUBMIT (Sends Real OTP to Email) ──
  const handleRegisterSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfoMsg('')

    if (!regForm.name.trim()) return setError('Full name is required.')
    if (!regForm.email.trim() && !regForm.mobile.trim()) {
      return setError('Please provide either an email address or mobile number.')
    }
    if (regForm.email.trim() && !regForm.email.includes('@')) {
      return setError('Please enter a valid email address.')
    }
    if (regForm.password.length < 6) {
      return setError('Password must be at least 6 characters.')
    }
    if (regForm.password !== regForm.confirm) {
      return setError('Passwords do not match.')
    }

    setLoading(true)
    const result = await initiateRegistration(regForm)
    setLoading(false)

    if (!result.ok) {
      setError(
        result.needsEmailConfig
          ? `${result.msg} You can ask an Admin to configure EmailJS, or register using only your Mobile Number (leave Email blank).`
          : result.msg
      )
      return
    }

    if (result.step === 'otp') {
      setPendingEmail(result.email)
      setTab('otp_verify')
      setResendTimer(30)
      setInfoMsg(result.msg || `Verification code sent to ${result.email}. Check your inbox!`)
      toast.success('Verification code dispatched to your email!', { icon: '✉️' })
    } else {
      // Direct registration completed (mobile only)
      toast.success('Account created successfully! 🌍', { duration: 3500 })
      navigate('/dashboard', { replace: true })
    }
  }

  // ── 3. OTP VERIFICATION SUBMIT ──
  const handleOtpSubmit = (e) => {
    e.preventDefault()
    setError('')

    const cleanOtp = otpCode.trim()
    if (cleanOtp.length < 6) {
      return setError('Please enter the complete 6-digit code sent to your email.')
    }

    setLoading(true)
    const result = completeOtpRegistration(pendingEmail, cleanOtp)
    setLoading(false)

    if (!result.ok) {
      setError(result.msg)
      return
    }

    toast.success('Email verified successfully! Welcome to TravelBuddy AI 🚀', { duration: 4000 })
    navigate('/dashboard', { replace: true })
  }

  // ── 4. RESEND OTP ──
  const handleResendOtp = async () => {
    if (resendTimer > 0 || !pendingEmail) return
    setError('')
    setLoading(true)

    const result = await resendOtp(pendingEmail, regForm.name, regForm)
    setLoading(false)

    if (result.ok) {
      setResendTimer(30)
      setInfoMsg(`A new code was dispatched to ${pendingEmail}.`)
      toast.success('New OTP sent to your email!', { icon: '📨' })
    } else {
      setError(result.error || 'Failed to resend email. Please check your email configuration.')
    }
  }

  return (
    <div className="lp-root">

      {/* ── LEFT HERO BANNER ── */}
      <div className="lp-hero">
        <div className="lp-orb lp-orb1" />
        <div className="lp-orb lp-orb2" />
        <div className="lp-orb lp-orb3" />
        <div className="lp-grid" />

        <div className="lp-hero-inner">
          {/* Logo */}
          <div className="lp-logo">
            <div className="lp-logo-icon"><Plane size={22} /></div>
            <span className="lp-logo-text">TravelBuddy<strong> AI</strong></span>
          </div>

          {/* Headline */}
          <h1 className="lp-headline">
            Discover the World<br />
            <span className="lp-gradient-text">Smarter &amp; Faster</span>
          </h1>
          <p className="lp-sub">
            AI-powered travel planning, connected itineraries, verified Google landmark reviews, and smart budget tracking.
          </p>

          {/* Stats */}
          <div className="lp-facts">
            {TRAVEL_FACTS.map(f => (
              <div key={f.label} className="lp-fact">
                <span className="lp-fact-emoji">{f.emoji}</span>
                <span className="lp-fact-stat">{f.stat}</span>
                <span className="lp-fact-label">{f.label}</span>
              </div>
            ))}
          </div>

          {/* Destination tags */}
          <div className="lp-tags">
            {DESTINATION_TAGS.map(tag => (
              <span key={tag} className="lp-tag">{tag}</span>
            ))}
          </div>
        </div>

        {/* Bottom pin */}
        <div className="lp-pin-row">
          <MapPin size={15} />
          <span>31 Countries · 310+ Real-World Curated Destinations</span>
        </div>
      </div>

      {/* ── RIGHT AUTH FORM ── */}
      <div className="lp-form-side">

        {/* Security Badge */}
        <div className="lp-top-actions">
          <div className="lp-secure-badge glass">
            <Shield size={13} style={{ color: '#10B981' }} />
            <span>Secure 256-bit Verification</span>
          </div>
        </div>

        <div className="lp-card glass">

          {/* Tab Navigation */}
          {tab !== 'otp_verify' && (
            <div className="lp-tabs">
              <button
                className={`lp-tab ${tab === 'login' ? 'active' : ''}`}
                onClick={() => { setTab('login'); setError(''); setInfoMsg('') }}
              >
                Sign In
              </button>
              <button
                className={`lp-tab ${tab === 'register' ? 'active' : ''}`}
                onClick={() => { setTab('register'); setError(''); setInfoMsg('') }}
              >
                Create Account
              </button>
            </div>
          )}

          {/* Form Header */}
          <div className="lp-card-head">
            <h2>
              {tab === 'login' && 'Welcome back! 👋'}
              {tab === 'register' && 'Create Your Account 🌍'}
              {tab === 'otp_verify' && 'Verify Your Email ✉️'}
            </h2>
            <p>
              {tab === 'login' && 'Enter your email or mobile number to continue.'}
              {tab === 'register' && 'Register with your email or mobile to get started.'}
              {tab === 'otp_verify' && `We've sent a 6-digit verification code to your real email:`}
            </p>
            {tab === 'otp_verify' && (
              <div className="lp-target-email">
                <strong>{pendingEmail}</strong>
              </div>
            )}
          </div>

          {/* ── TAB 1: SIGN IN FORM ── */}
          {tab === 'login' && (
            <form className="lp-form" onSubmit={handleLoginSubmit}>
              <div className="lp-field">
                <label className="lp-label"><Mail size={12} /> Email or Mobile Number</label>
                <input
                  className="lp-input"
                  type="text"
                  placeholder="name@email.com or +91 9876543210"
                  value={loginId}
                  onChange={e => { setLoginId(e.target.value); setError('') }}
                  autoComplete="username"
                  required
                />
              </div>

              <div className="lp-field">
                <div className="lp-field-header">
                  <label className="lp-label"><Lock size={12} /> Password</label>
                </div>
                <div className="lp-pass-wrap">
                  <input
                    className="lp-input"
                    type={showPass ? 'text' : 'password'}
                    placeholder="Enter your password"
                    value={loginPass}
                    onChange={e => { setLoginPass(e.target.value); setError('') }}
                    autoComplete="current-password"
                    required
                  />
                  <button
                    type="button"
                    className="lp-eye"
                    onClick={() => setShowPass(s => !s)}
                    title={showPass ? 'Hide password' : 'Show password'}
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              {error && <div className="lp-error">⚠️ {error}</div>}

              <button className="lp-submit btn btn-primary" type="submit" disabled={loading}>
                {loading ? (
                  <><span className="lp-spinner" /> Signing in…</>
                ) : (
                  <><ArrowRight size={15} /> Sign In</>
                )}
              </button>
            </form>
          )}

          {/* ── TAB 2: REGISTER FORM ── */}
          {tab === 'register' && (
            <form className="lp-form" onSubmit={handleRegisterSubmit}>
              <div className="lp-field">
                <label className="lp-label"><User size={12} /> Full Name</label>
                <input
                  className="lp-input"
                  type="text"
                  placeholder="e.g. John Doe"
                  value={regForm.name}
                  onChange={setReg('name')}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="lp-field">
                <label className="lp-label"><Mail size={12} /> Real Email Address (for verification OTP)</label>
                <input
                  className="lp-input"
                  type="email"
                  placeholder="you@email.com"
                  value={regForm.email}
                  onChange={setReg('email')}
                  autoComplete="email"
                  required
                />
                <span className="lp-input-hint">A real 6-digit OTP will be delivered directly to this email inbox.</span>
              </div>

              <div className="lp-field">
                <label className="lp-label"><Phone size={12} /> Mobile Number (Optional)</label>
                <input
                  className="lp-input"
                  type="tel"
                  placeholder="+91 9876543210"
                  value={regForm.mobile}
                  onChange={setReg('mobile')}
                  autoComplete="tel"
                />
              </div>

              <div className="lp-field">
                <label className="lp-label"><Lock size={12} /> Password (min 6 chars)</label>
                <div className="lp-pass-wrap">
                  <input
                    className="lp-input"
                    type={showPass ? 'text' : 'password'}
                    placeholder="Create a password"
                    value={regForm.password}
                    onChange={setReg('password')}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="lp-eye"
                    onClick={() => setShowPass(s => !s)}
                  >
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <div className="lp-field">
                <label className="lp-label"><Lock size={12} /> Confirm Password</label>
                <input
                  className="lp-input"
                  type={showPass ? 'text' : 'password'}
                  placeholder="Repeat your password"
                  value={regForm.confirm}
                  onChange={setReg('confirm')}
                  autoComplete="new-password"
                  required
                />
              </div>

              {error && <div className="lp-error">⚠️ {error}</div>}

              <button className="lp-submit btn btn-primary" type="submit" disabled={loading}>
                {loading ? (
                  <><span className="lp-spinner" /> Sending Verification Code…</>
                ) : (
                  <><Send size={14} /> Send OTP &amp; Register</>
                )}
              </button>
            </form>
          )}

          {/* ── TAB 3: REAL EMAIL OTP VERIFICATION SCREEN ── */}
          {tab === 'otp_verify' && (
            <form className="lp-form" onSubmit={handleOtpSubmit}>
              {infoMsg && (
                <div className="lp-info-banner">
                  <CheckCircle2 size={16} />
                  <span>{infoMsg}</span>
                </div>
              )}

              <div className="lp-field">
                <label className="lp-label"><Key size={12} /> Enter 6-Digit Email OTP</label>
                <input
                  ref={otpInputRef}
                  className="lp-input lp-otp-input"
                  type="text"
                  maxLength={6}
                  placeholder="• • • • • •"
                  value={otpCode}
                  onChange={e => {
                    const val = e.target.value.replace(/[^0-9]/g, '')
                    setOtpCode(val)
                    setError('')
                  }}
                  autoComplete="one-time-code"
                  required
                />
                <span className="lp-input-hint">
                  🔒 For your security, the OTP is sent exclusively to your email and is never displayed on screen.
                </span>
              </div>

              {error && <div className="lp-error">⚠️ {error}</div>}

              <button className="lp-submit btn btn-primary" type="submit" disabled={loading || otpCode.length < 6}>
                {loading ? (
                  <><span className="lp-spinner" /> Verifying Code…</>
                ) : (
                  <><CheckCircle2 size={15} /> Verify &amp; Complete Registration</>
                )}
              </button>

              {/* Resend & Back buttons */}
              <div className="lp-otp-actions">
                <button
                  type="button"
                  className="lp-resend-btn"
                  onClick={handleResendOtp}
                  disabled={resendTimer > 0 || loading}
                >
                  <RefreshCw size={12} className={loading ? 'loading-spin' : ''} />
                  {resendTimer > 0 ? `Resend Code in ${resendTimer}s` : 'Resend Verification Code'}
                </button>

                <button
                  type="button"
                  className="lp-back-btn"
                  onClick={() => {
                    setTab('register')
                    setError('')
                    setOtpCode('')
                  }}
                >
                  ← Change Email Address
                </button>
              </div>
            </form>
          )}

          {/* Divider & Switch */}
          <div className="lp-divider"><span>Secure · Database Connected · Verified Accounts</span></div>

          <p className="lp-switch">
            {tab === 'login' ? (
              <>New to TravelBuddy? <button type="button" onClick={() => { setTab('register'); setError('') }}>Create an account →</button></>
            ) : tab === 'register' ? (
              <>Already registered? <button type="button" onClick={() => { setTab('login'); setError('') }}>Sign in here →</button></>
            ) : (
              <>Already have an account? <button type="button" onClick={() => { setTab('login'); setError('') }}>Back to Sign In →</button></>
            )}
          </p>
        </div>

        <div className="lp-footer">
          <Sparkles size={12} /> Powered by TravelBuddy AI · Built-in Accounts Database
        </div>
      </div>
    </div>
  )
}
