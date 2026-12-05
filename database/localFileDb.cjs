const fs = require('fs')
const path = require('path')
const os = require('os')

const ADMIN_EMAIL = '192472201.simats@saveetha.com'
const ADMIN_DEFAULT_PASSWORD = 'jayesh@7123'

const SEED_USERS = [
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
    lastLogin: new Date().toISOString(),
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
  },
]

function getDbFilePath() {
  const baseDir = process.env.APPDATA || path.join(os.homedir(), 'AppData', 'Roaming')
  return path.join(baseDir, 'TravelBuddy AI', 'travelbuddy-db.json')
}

function getWorkspaceMirrorPath() {
  const candidate = path.resolve(__dirname, 'travelbuddy-db.json')
  // Only mirror when running inside unpacked workspace (not inside app.asar)
  if (!candidate.includes('app.asar')) return candidate
  return null
}

function ensureAdminAndSeeds(users = []) {
  const map = new Map()
  for (const seed of SEED_USERS) {
    map.set(seed.email.toLowerCase(), { ...seed })
  }
  for (const u of users) {
    if (!u) continue
    const key = (u.email || u.mobile || u.id || '').toLowerCase().trim()
    if (!key) continue
    const existing = map.get(key)
    const isAdmin = (u.email || '').toLowerCase().trim() === ADMIN_EMAIL.toLowerCase()
    map.set(key, {
      ...(existing || {}),
      ...u,
      role: isAdmin ? 'admin' : (u.role === 'admin' ? 'user' : (u.role || 'user')),
      password: isAdmin ? ADMIN_DEFAULT_PASSWORD : (u.password || existing?.password || ''),
      isVerified: isAdmin ? true : (u.isVerified ?? true),
    })
  }
  return Array.from(map.values())
}

function readDb() {
  const primaryPath = getDbFilePath()
  const mirrorPath = getWorkspaceMirrorPath()

  let parsed = null
  for (const filePath of [primaryPath, mirrorPath].filter(Boolean)) {
    try {
      if (fs.existsSync(filePath)) {
        parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'))
        break
      }
    } catch {
      // try next
    }
  }

  const db = {
    users: ensureAdminAndSeeds(parsed?.users || []),
    deletedIds: Array.isArray(parsed?.deletedIds) ? parsed.deletedIds : [],
    trips: Array.isArray(parsed?.trips) ? parsed.trips : [],
    favorites: Array.isArray(parsed?.favorites) ? parsed.favorites : [],
    updatedAt: parsed?.updatedAt || new Date().toISOString(),
  }

  writeDb(db)
  return db
}

function writeDb(db) {
  const primaryPath = getDbFilePath()
  const mirrorPath = getWorkspaceMirrorPath()
  const serialized = JSON.stringify({
    users: db.users,
    deletedIds: db.deletedIds || [],
    trips: db.trips || [],
    favorites: db.favorites || [],
    updatedAt: new Date().toISOString(),
  }, null, 2)

  for (const filePath of [primaryPath, mirrorPath].filter(Boolean)) {
    try {
      fs.mkdirSync(path.dirname(filePath), { recursive: true })
      fs.writeFileSync(filePath, serialized, 'utf8')
    } catch {
      // ignore read-only mirror failure
    }
  }
}

function mergeUsers(incomingUsers = [], replace = false) {
  const db = readDb()
  if (replace) {
    db.users = ensureAdminAndSeeds(incomingUsers)
    writeDb(db)
    return db
  }

  const byKey = new Map()
  for (const u of db.users) {
    const k = (u.email || u.mobile || u.id || '').toLowerCase().trim()
    if (k) byKey.set(k, u)
  }
  for (const u of incomingUsers) {
    if (!u) continue
    const k = (u.email || u.mobile || u.id || '').toLowerCase().trim()
    if (!k) continue
    const prev = byKey.get(k)
    const isAdmin = (u.email || '').toLowerCase().trim() === ADMIN_EMAIL.toLowerCase()
    if (!prev) {
      byKey.set(k, {
        ...u,
        role: isAdmin ? 'admin' : (u.role === 'admin' ? 'user' : (u.role || 'user')),
      })
    } else {
      const prevTime = new Date(prev.updatedAt || prev.lastLogin || prev.createdAt || 0).getTime()
      const incTime = new Date(u.updatedAt || u.lastLogin || u.createdAt || 0).getTime()
      const merged = incTime >= prevTime ? { ...prev, ...u } : { ...u, ...prev }
      if (isAdmin) {
        merged.role = 'admin'
        merged.password = ADMIN_DEFAULT_PASSWORD
      }
      byKey.set(k, merged)
    }
  }

  db.users = ensureAdminAndSeeds(Array.from(byKey.values()))
  writeDb(db)
  return db
}

function saveTripsAndFavs({ trips, favorites }) {
  const db = readDb()
  if (Array.isArray(trips)) db.trips = trips
  if (Array.isArray(favorites)) db.favorites = favorites
  writeDb(db)
  return db
}

module.exports = {
  readDb,
  mergeUsers,
  saveTripsAndFavs,
  getDbFilePath,
}

