import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { useEffect, useState } from 'react'
import { TripProvider } from './context/TripContext'
import { AuthProvider } from './context/AuthContext'
import { CurrencyProvider } from './context/CurrencyContext'
import { LanguageProvider } from './context/LanguageContext'
import { useAuth } from './context/AuthContext'
import AppLayout from './components/layout/AppLayout'
import Dashboard from './pages/Dashboard'
import AIAssistant from './pages/AIAssistant'
import Explore from './pages/Explore'
import TripPlanner from './pages/TripPlanner'
import MyTrips from './pages/MyTrips'
import Favorites from './pages/Favorites'
import Settings from './pages/Settings'
import Login from './pages/Login'
import Recommendations from './pages/Recommendations'
import AdminDashboard from './pages/AdminDashboard'

// For Admin-only routes (Enterprise Admin Console)
function AdminRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'admin') return <Navigate to="/dashboard" replace />
  return children
}

// For Traveler routes: regular users only. If Admin visits, redirect to /admin
function UserRoute({ children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  return children
}

// Smart Root / Fallback redirect based on role
function RoleRedirect() {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'admin') return <Navigate to="/admin" replace />
  return <Navigate to="/dashboard" replace />
}

function AppRoutes({ theme, toggleTheme }) {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Dedicated Enterprise Admin Portal (Zero traveler fluff/sidebar) */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminDashboard theme={theme} toggleTheme={toggleTheme} />
          </AdminRoute>
        }
      />

      {/* Traveler Layout & Routes (Zero admin components/badges) */}
      <Route
        path="/"
        element={
          <UserRoute>
            <AppLayout theme={theme} toggleTheme={toggleTheme} />
          </UserRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard"       element={<Dashboard />} />
        <Route path="assistant"       element={<AIAssistant />} />
        <Route path="explore"         element={<Explore />} />
        <Route path="plan"            element={<TripPlanner />} />
        <Route path="trips"           element={<MyTrips />} />
        <Route path="favorites"       element={<Favorites />} />
        <Route path="recommendations" element={<Recommendations />} />
        <Route path="settings"        element={<Settings theme={theme} toggleTheme={toggleTheme} />} />
      </Route>

      {/* Fallback route: smart redirect depending on auth & role */}
      <Route path="*" element={<RoleRedirect />} />
    </Routes>
  )
}

export default function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('tb-theme') || 'dark')

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('tb-theme', theme)
  }, [theme])

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark')

  return (
    <AuthProvider>
      <TripProvider>
        <CurrencyProvider>
          <LanguageProvider>
          <BrowserRouter>
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  border: '1px solid rgba(255,255,255,0.10)',
                  borderRadius: '12px',
                  fontSize: '14px',
                  fontFamily: "'Plus Jakarta Sans', sans-serif",
                },
                success: { iconTheme: { primary: '#35D6E8', secondary: '#080D1A' } },
                error:   { iconTheme: { primary: '#FF5A5A', secondary: '#080D1A' } },
              }}
            />
            <AppRoutes theme={theme} toggleTheme={toggleTheme} />
          </BrowserRouter>
          </LanguageProvider>
        </CurrencyProvider>
      </TripProvider>
    </AuthProvider>
  )
}
