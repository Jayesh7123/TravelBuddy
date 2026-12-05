// ============================================================
// TravelBuddy AI — Real Email OTP Dispatch & Verification Service
// Sends real 6-digit OTPs to user inboxes using EmailJS
// Strict security: OTP is NEVER displayed on the screen or in alerts
// ============================================================

import emailjs from '@emailjs/browser'
import { EMAILJS_CONFIG } from '../config/emailConfig'

const STORAGE_CONFIG_KEY = 'tb_emailjs_config'
const OTP_EXPIRY_MS = 10 * 60 * 1000 // 10 minutes validity

// In-memory pending registration sessions
const pendingRegistrations = new Map()

/**
 * Get active EmailJS credentials
 * Priority: localStorage -> Environment variables -> emailConfig.js
 */
export function getEmailConfig() {
  try {
    const custom = localStorage.getItem(STORAGE_CONFIG_KEY)
    if (custom) {
      const parsed = JSON.parse(custom)
      if (parsed.serviceId && parsed.templateId && parsed.publicKey) {
        return parsed
      }
    }
  } catch {
    // ignore
  }

  return {
    serviceId: import.meta.env.VITE_EMAILJS_SERVICE_ID || EMAILJS_CONFIG.serviceId || '',
    templateId: import.meta.env.VITE_EMAILJS_TEMPLATE_ID || EMAILJS_CONFIG.templateId || '',
    publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY || EMAILJS_CONFIG.publicKey || '',
  }
}

/**
 * Save user custom EmailJS configuration
 */
export function saveEmailConfig(config) {
  try {
    localStorage.setItem(STORAGE_CONFIG_KEY, JSON.stringify(config))
    return true
  } catch (err) {
    console.error('Failed to save email config:', err)
    return false
  }
}

/**
 * Check if EmailJS is properly configured with non-placeholder values
 */
export function isEmailConfigured() {
  const cfg = getEmailConfig()
  const isPlaceholder = (val) => !val || val.includes('XXXXXXX') || val.length < 5
  return !isPlaceholder(cfg.serviceId) && !isPlaceholder(cfg.templateId) && !isPlaceholder(cfg.publicKey)
}

/**
 * Generate a cryptographically secure 6-digit OTP
 */
function generate6DigitOtp() {
  const array = new Uint32Array(1)
  window.crypto.getRandomValues(array)
  const code = (100000 + (array[0] % 900000)).toString()
  return code
}

/**
 * Send REAL verification OTP to the user's real email address
 * IMPORTANT: The generated OTP is NEVER returned to the client or displayed on screen.
 */
export async function sendRealEmailOtp(email, name, registrationPayload) {
  const cleanEmail = (email || '').toLowerCase().trim()
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, error: 'A valid email address is required to receive your OTP.' }
  }

  const config = getEmailConfig()
  if (!isEmailConfigured()) {
    return {
      ok: false,
      needsConfig: true,
      error: 'Email service credentials not configured. Please add your free EmailJS keys to send real emails to your inbox.'
    }
  }

  // 1. Generate real 6-digit OTP
  const otpCode = generate6DigitOtp()
  const expiresAt = Date.now() + OTP_EXPIRY_MS

  // 2. Store session securely in memory (never exposed to UI)
  pendingRegistrations.set(cleanEmail, {
    otp: otpCode,
    expiresAt,
    attempts: 0,
    name: name || cleanEmail.split('@')[0],
    email: cleanEmail,
    payload: registrationPayload,
  })

  // 3. Dispatch real email via EmailJS
  try {
    const templateParams = {
      to_email: cleanEmail,
      recipient_email: cleanEmail,
      email: cleanEmail,
      user_name: name || cleanEmail.split('@')[0],
      otp_code: otpCode,
      otp: otpCode,
      passcode: otpCode,
      app_name: 'TravelBuddy AI',
      expiry_minutes: '10',
    }

    const response = await emailjs.send(
      config.serviceId,
      config.templateId,
      templateParams,
      config.publicKey
    )

    if (response.status === 200 || response.text === 'OK') {
      return {
        ok: true,
        email: cleanEmail,
        message: `Verification code sent to ${cleanEmail}. Please check your inbox and spam folder.`
      }
    } else {
      throw new Error(`EmailJS responded with status: ${response.status} (${response.text})`)
    }
  } catch (err) {
    console.error('Email dispatch error:', err)
    return {
      ok: false,
      error: err.text || err.message || 'Failed to dispatch email. Please check your EmailJS configuration.'
    }
  }
}

/**
 * Verify entered OTP against the real code sent to the email
 * Never displays OTP on screen
 */
export function verifyEmailOtp(email, enteredOtp) {
  const cleanEmail = (email || '').toLowerCase().trim()
  const cleanEntered = (enteredOtp || '').toString().trim()

  const session = pendingRegistrations.get(cleanEmail)
  if (!session) {
    return {
      ok: false,
      error: 'No active verification session found. Please request a new code.'
    }
  }

  if (Date.now() > session.expiresAt) {
    pendingRegistrations.delete(cleanEmail)
    return {
      ok: false,
      expired: true,
      error: 'Verification code has expired. Please request a new code.'
    }
  }

  session.attempts += 1
  if (session.attempts > 5) {
    pendingRegistrations.delete(cleanEmail)
    return {
      ok: false,
      error: 'Too many incorrect attempts. Please request a new code.'
    }
  }

  // Exact comparison
  if (session.otp !== cleanEntered) {
    return {
      ok: false,
      error: 'Incorrect verification code. Please check your email inbox and try again.'
    }
  }

  // Verified successfully! Return registration payload and remove session
  const payload = session.payload
  pendingRegistrations.delete(cleanEmail)
  return {
    ok: true,
    email: cleanEmail,
    payload,
  }
}

/**
 * Send a quick test email to verify EmailJS configuration works live
 */
export async function sendTestEmail(testRecipient) {
  const config = getEmailConfig()
  if (!isEmailConfigured()) {
    return { ok: false, error: 'Email service credentials are missing or incomplete.' }
  }

  try {
    const testOtp = generate6DigitOtp()
    const response = await emailjs.send(
      config.serviceId,
      config.templateId,
      {
        to_email: testRecipient,
        recipient_email: testRecipient,
        user_name: 'Traveler',
        otp_code: testOtp,
        app_name: 'TravelBuddy AI',
        expiry_minutes: '10',
      },
      config.publicKey
    )

    if (response.status === 200 || response.text === 'OK') {
      return { ok: true, message: `Test email successfully delivered to ${testRecipient}!` }
    }
    throw new Error(response.text || `Status ${response.status}`)
  } catch (err) {
    return { ok: false, error: err.text || err.message || 'Email delivery failed.' }
  }
}
