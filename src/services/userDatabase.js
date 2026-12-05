// ============================================================
// TravelBuddy AI — Persistent User Accounts Database Service
// Handles user registration, authentication, verification & profile management
// ============================================================

const DB_KEY = 'tb_travelbuddy_users_db'

export const ADMIN_EMAIL = '192472201.simats@saveetha.com'
export const ADMIN_DEFAULT_PASSWORD = 'jayesh@7123'

const AVATAR_COLORS = [
  '#4285FF', '#35D6E8', '#8B5CF6', '#F59E0B',
  '#10B981', '#EC4899', '#EF4444', '#F97316'
]

function getRandomColor() {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)]
}

// Initial default seed users: Exclusive Administrator + Verified User Accounts
const INITIAL_USERS = [
  {
    id: 'usr_admin_001',
    name: 'Jayesh (Admin)',
    email: ADMIN_EMAIL,
    mobile: '+91 9876543210',
    password: ADMIN_DEFAULT_PASSWORD,
    avatarColor: '#8B5CF6',
    role: 'admin',
    isVerified: true,
    createdAt: '2026-11-20T10:00:00.000Z',
    lastLogin: '2026-11-22T13:00:00.000Z',
    interests: ['Beach', 'Culture', 'Mountains'],
    tripsCount: 3,
  },
  {
    id: 'usr_jayesh_001',
    name: 'Jayesh',
    email: 'yalakatturujayesh@gmail.com',
    mobile: '9901558499',
    password: 'jay@123',
    avatarColor: '#35D6E8',
    role: 'user',
    isVerified: true,
    createdAt: '2026-11-22T10:00:00.000Z',
    lastLogin: '2026-12-04T19:00:00.000Z',
    interests: ['Nature', 'Culture', 'Food'],
    tripsCount: 0,
  },
  {
    id: 'usr_traveler_002',
    name: 'Jayesh Traveler',
    email: 'traveler@travelbuddy.ai',
    mobile: '+91 9811122233',
    password: 'password123',
    avatarColor: '#4285FF',
    role: 'user',
    isVerified: true,
    createdAt: '2026-11-21T09:00:00.000Z',
    lastLogin: '2026-11-22T10:00:00.000Z',
    interests: ['Nature', 'Road Trips'],
    tripsCount: 1,
  }
]

/**
 * Load all users from persistent database and guarantee admin account exists
 */
export function getAllUsers() {
  try {
    let users = []
    const raw = localStorage.getItem(DB_KEY)

    if (raw) {
      try {
        users = JSON.parse(raw)
      } catch {
        users = [...INITIAL_USERS]
      }
    } else {
      users = [...INITIAL_USERS]
    }

    // Ensure the designated Administrator always exists with the requested credentials
    let adminFound = false
    users = users.map(u => {
      const uEmail = (u.email || '').toLowerCase().trim()
      if (uEmail === ADMIN_EMAIL.toLowerCase()) {
        adminFound = true
        return {
          ...u,
          name: u.name || 'Jayesh (Admin)',
          password: ADMIN_DEFAULT_PASSWORD,
          role: 'admin',
          isVerified: true,
        }
      }
      // Guarantee all non-admin accounts have standard 'user' role
      return {
        ...u,
        role: u.role === 'admin' ? 'user' : (u.role || 'user'),
      }
    })

    if (!adminFound) {
      users.unshift({
        id: 'usr_admin_001',
        name: 'Jayesh (Admin)',
        email: ADMIN_EMAIL,
        mobile: '+91 9876543210',
        password: ADMIN_DEFAULT_PASSWORD,
        avatarColor: '#8B5CF6',
        role: 'admin',
        isVerified: true,
        createdAt: new Date().toISOString(),
        lastLogin: new Date().toISOString(),
        interests: ['Beach', 'Culture', 'Mountains'],
        tripsCount: 3,
      })
    }

    // Ensure seeded primary user accounts exist alongside any custom accounts
    for (const seed of INITIAL_USERS) {
      const exists = users.some(u => (u.email || '').toLowerCase().trim() === seed.email.toLowerCase())
      if (!exists) users.push({ ...seed })
    }

    saveUsersLocalOnly(users)
    return users
  } catch (err) {
    console.error('Error reading users database:', err)
    return INITIAL_USERS
  }
}

function getApiBase() {
  return ((typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || '').replace(/\/$/, '')
}

function saveUsersLocalOnly(users) {
  try {
    localStorage.setItem(DB_KEY, JSON.stringify(users))
    const legacyMap = {}
    users.forEach(u => {
      if (u.email) legacyMap[u.email.toLowerCase()] = u
    })
    localStorage.setItem('tb-users', JSON.stringify(legacyMap))
  } catch (err) {
    console.error('Error saving users database:', err)
  }
}

function pushUsersToServer(users, replace = false) {
  if (typeof fetch !== 'function' || typeof window === 'undefined') return
  const base = getApiBase()
  fetch(`${base}/api/db/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ users, replace })
  }).catch(() => {})
}

/**
 * Bidirectional sync between browser/Electron localStorage and shared disk database
 */
export async function syncUsersWithServer() {
  if (typeof fetch !== 'function' || typeof window === 'undefined') return getAllUsers()
  try {
    const localUsers = getAllUsers()
    const base = getApiBase()
    const res = await fetch(`${base}/api/db/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ users: localUsers, replace: false })
    })
    if (res.ok) {
      const data = await res.json()
      if (Array.isArray(data?.users) && data.users.length > 0) {
        saveUsersLocalOnly(data.users)
        return data.users
      }
    }
  } catch {
    // Offline/static fallback silently keeps localStorage
  }
  return getAllUsers()
}

/**
 * Save users array to storage + shared disk database
 */
function saveUsers(users, replace = false) {
  saveUsersLocalOnly(users)
  pushUsersToServer(users, replace)
}

/**
 * Clean phone number for normalized matching
 */
export function normalizePhone(phone) {
  if (!phone) return ''
  return phone.replace(/[^0-9]/g, '')
}

/**
 * Find user by Email OR Mobile number
 */
export function findUserByIdentifier(identifier) {
  if (!identifier) return null
  const cleanId = identifier.trim().toLowerCase()
  const cleanPhone = normalizePhone(identifier)
  const users = getAllUsers()

  return users.find(u => {
    const userEmail = (u.email || '').toLowerCase().trim()
    const userPhone = normalizePhone(u.mobile)

    if (cleanId.includes('@') && userEmail === cleanId) return true
    if (userEmail === cleanId) return true
    if (cleanPhone && userPhone && (userPhone === cleanPhone || userPhone.endsWith(cleanPhone) || cleanPhone.endsWith(userPhone))) return true
    return false
  }) || null
}

/**
 * Check if a user already exists with given email or mobile
 */
export function checkUserExists(email, mobile) {
  const users = getAllUsers()
  const cleanEmail = (email || '').toLowerCase().trim()
  const cleanPhone = normalizePhone(mobile)

  for (const u of users) {
    if (cleanEmail && u.email && u.email.toLowerCase().trim() === cleanEmail) {
      return { exists: true, field: 'email', message: 'An account with this email address already exists.' }
    }
    if (cleanPhone && u.mobile && normalizePhone(u.mobile) === cleanPhone) {
      return { exists: true, field: 'mobile', message: 'An account with this mobile number already exists.' }
    }
  }
  return { exists: false }
}

/**
 * Create a new user in the database
 */
export function createUser({ name, email, mobile = '', password, isVerified = true }) {
  const users = getAllUsers()
  const cleanEmail = (email || '').toLowerCase().trim()

  const newUser = {
    id: `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    name: name.trim(),
    email: cleanEmail,
    mobile: mobile.trim(),
    password: password,
    avatarColor: getRandomColor(),
    role: cleanEmail === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'user',
    isVerified,
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
    interests: [],
    tripsCount: 0,
  }

  users.push(newUser)
  saveUsers(users)
  return newUser
}

/**
 * Update user details by ID
 */
export function updateUser(id, updates) {
  const users = getAllUsers()
  const index = users.findIndex(u => u.id === id)
  if (index === -1) return null

  // Ensure role cannot be escalated to admin unless email is ADMIN_EMAIL
  const safeUpdates = { ...updates }
  if (safeUpdates.role && safeUpdates.role === 'admin') {
    const targetEmail = (safeUpdates.email || users[index].email || '').toLowerCase().trim()
    if (targetEmail !== ADMIN_EMAIL.toLowerCase()) {
      safeUpdates.role = 'user'
    }
  }

  users[index] = { ...users[index], ...safeUpdates, updatedAt: new Date().toISOString() }
  saveUsers(users)
  return users[index]
}

/**
 * Delete a user from database (Administrator is protected)
 */
export function deleteUser(id) {
  const users = getAllUsers()
  const filtered = users.filter(u => {
    if (u.id === id) {
      // Protect administrator from being deleted
      if ((u.email || '').toLowerCase().trim() === ADMIN_EMAIL.toLowerCase()) {
        return true
      }
      return false
    }
    return true
  })
  saveUsers(filtered, true)
  return filtered
}

/**
 * Get database summary statistics
 */
export function getDatabaseStats() {
  const users = getAllUsers()
  return {
    totalUsers: users.length,
    verifiedUsers: users.filter(u => u.isVerified).length,
    adminUsers: users.filter(u => u.role === 'admin').length,
  }
}

/**
 * Reset database with fresh sample data
 */
export function resetDatabase() {
  saveUsers(INITIAL_USERS, true)
  return INITIAL_USERS
}
