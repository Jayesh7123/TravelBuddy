import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import TopBar from './TopBar'
import MobileBottomNav from './MobileBottomNav'
import { AndroidStatusBar, AndroidNavigationBar } from './AndroidChrome'
import './AppLayout.css'

export default function AppLayout({ theme, toggleTheme }) {
  return (
    <div className="app-layout">
      {/* Android Top System Bar (for Mobile View) */}
      <AndroidStatusBar />

      <Sidebar />

      <div className="main-content">
        <TopBar theme={theme} toggleTheme={toggleTheme} />
        <main className="page-wrapper">
          <Outlet />
        </main>
      </div>

      {/* Android Mobile Navigation & Gesture Bar */}
      <MobileBottomNav />
      <AndroidNavigationBar />
    </div>
  )
}
