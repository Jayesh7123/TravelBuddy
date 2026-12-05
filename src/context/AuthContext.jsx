// ============================================================
// TravelBuddy AI — Unified Authentication & User Database Context
// Supports Email/Mobile Login, Real Email OTP Registration, and User Database Management
// ============================================================

import { createContext, useContext, useState, useEffect } from 'react'
import {
  getAllUsers,
  findUserByIdentifier,
  checkUserExists,
  createUser,
  updateUser as dbUpdateUser,
  deleteUser as dbDeleteUser,
  getDatabaseStats,
  resetDatabase,
  syncUsersWithServer,
  ADMIN_EMAIL
} from '../services/userDatabase'
import {
  sendRealEmailOtp,
  verifyEmailOtp,
  isEmailConfigured,
  getEmailConfig,
  saveEmailConfig,
  sendTestEmail
} from '../services/emailOtpService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('tb-user') || 'null')
    } catch {
      return null
    }
  })

  // Sync accounts with shared persistent database + refresh active session
  useEffect(() => {
    syncUsersWithServer().then(users => {
      if (user?.id && Array.isArray(users)) {
        const current = users.find(u => u.id === user.id)
        if (current) {
          const session = {
            id: current.id,
            name: current.name,
            email: current.email,
            mobile: current.mobile,
            avatarColor: current.avatarColor,
            role: current.role,
            interests: current.interests || [],
          }
          localStorage.setItem('tb-user', JSON.stringify(session))
        }
      }
    })
  }, [])

  /**
   * Log in user with Email OR Mobile number + Password
   */
  const login = (identifier, password) => {
    const cleanId = (identifier || '').trim()
    if (!cleanId) return { ok: false, msg: 'Please enter your email address or mobile number.' }
    if (!password) return { ok: false, msg: 'Password is required.' }

    const foundUser = findUserByIdentifier(cleanId)
    if (!foundUser) {
      return { ok: false, msg: 'Account not found. Please check your credentials or register.' }
    }

    if (foundUser.password !== password) {
      return { ok: false, msg: 'Incorrect password. Please try again.' }
    }

    // Update last login
    dbUpdateUser(foundUser.id, { lastLogin: new Date().toISOString() })

    const session = {
      id: foundUser.id,
      name: foundUser.name,
      email: foundUser.email,
      mobile: foundUser.mobile,
      avatarColor: foundUser.avatarColor,
      role: foundUser.role,
      interests: foundUser.interests || [],
    }

    setUser(session)
    localStorage.setItem('tb-user', JSON.stringify(session))
    return { ok: true, user: session }
  }

  /**
   * Initiate registration: checks database and sends real OTP to email
   */
  const initiateRegistration = async ({ name, email, mobile, password }) => {
    const cleanName = (name || '').trim()
    const cleanEmail = (email || '').toLowerCase().trim()
    const cleanMobile = (mobile || '').trim()

    if (!cleanName) return { ok: false, msg: 'Full name is required.' }
    if (!cleanEmail && !cleanMobile) {
      return { ok: false, msg: 'Please provide either an email address or mobile number.' }
    }
    if (cleanEmail && !cleanEmail.includes('@')) {
      return { ok: false, msg: 'Please enter a valid email address.' }
    }
    if (!password || password.length < 6) {
      return { ok: false, msg: 'Password must be at least 6 characters.' }
    }

    // Check if user already exists in database
    const existence = checkUserExists(cleanEmail, cleanMobile)
    if (existence.exists) {
      return { ok: false, msg: existence.message }
    }

    // If email is provided, send real OTP to the email
    if (cleanEmail) {
      const emailResult = await sendRealEmailOtp(cleanEmail, cleanName, {
        name: cleanName,
        email: cleanEmail,
        mobile: cleanMobile,
        password,
      })

      if (!emailResult.ok) {
        return {
          ok: false,
          needsEmailConfig: emailResult.needsConfig,
          msg: emailResult.error
        }
      }

      return {
        ok: true,
        step: 'otp',
        email: cleanEmail,
        msg: emailResult.message
      }
    }

    // Direct registration with mobile only if no email provided
    const newUser = createUser({
      name: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
      password,
      isVerified: true,
    })

    const session = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      mobile: newUser.mobile,
      avatarColor: newUser.avatarColor,
      role: newUser.role,
      interests: [],
    }

    setUser(session)
    localStorage.setItem('tb-user', JSON.stringify(session))
    return { ok: true, step: 'done', user: session }
  }

  /**
   * Verify entered OTP and finalize user registration into database
   */
  const completeOtpRegistration = (email, enteredOtp) => {
    const verifyResult = verifyEmailOtp(email, enteredOtp)
    if (!verifyResult.ok) {
      return { ok: false, msg: verifyResult.error, expired: verifyResult.expired }
    }

    const payload = verifyResult.payload
    // Create new verified user in database
    const newUser = createUser({
      name: payload.name,
      email: payload.email,
      mobile: payload.mobile || '',
      password: payload.password,
      isVerified: true,
    })

    const session = {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      mobile: newUser.mobile,
      avatarColor: newUser.avatarColor,
      role: newUser.role,
      interests: [],
    }

    setUser(session)
    localStorage.setItem('tb-user', JSON.stringify(session))
    return { ok: true, user: session }
  }

  /**
   * Resend OTP to email
   */
  const resendOtp = async (email, name, payload) => {
    return await sendRealEmailOtp(email, name, payload)
  }

  /**
   * Log out active session
   */
  const logout = () => {
    setUser(null)
    localStorage.removeItem('tb-user')
  }

  /**
   * Update current user profile in session & database
   */
  const updateProfile = (updates) => {
    if (!user?.id) return
    const updated = dbUpdateUser(user.id, updates)
    if (updated) {
      const session = { ...user, ...updates }
      setUser(session)
      localStorage.setItem('tb-user', JSON.stringify(session))
    }
  }

  /**
   * Update user interests
   */
  const updateInterests = (interests) => {
    updateProfile({ interests })
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: user?.role === 'admin',
        adminEmail: ADMIN_EMAIL,
        login,
        initiateRegistration,
        completeOtpRegistration,
        resendOtp,
        logout,
        updateProfile,
        updateInterests,
        // Database management helpers
        getDatabaseStats,
        getAllUsers,
        deleteUser: dbDeleteUser,
        resetDatabase,
        // Email service helpers
        isEmailConfigured,
        getEmailConfig,
        saveEmailConfig,
        sendTestEmail,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
