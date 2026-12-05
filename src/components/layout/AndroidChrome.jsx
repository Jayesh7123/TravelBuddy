import { useState, useEffect } from 'react'
import { Wifi, BatteryMedium, Signal } from 'lucide-react'
import './AndroidChrome.css'

export function AndroidStatusBar() {
  const [time, setTime] = useState('')

  useEffect(() => {
    const updateTime = () => {
      const now = new Date()
      const hours = now.getHours().toString().padStart(2, '0')
      const minutes = now.getMinutes().toString().padStart(2, '0')
      setTime(`${hours}:${minutes}`)
    }
    updateTime()
    const interval = setInterval(updateTime, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="android-status-bar">
      <div className="asb-left">
        <span className="asb-time">{time || '12:30'}</span>
        <span className="asb-dot" />
      </div>

      {/* Android Center Camera Punch-Hole */}
      <div className="asb-camera-cutout" title="Front Camera">
        <div className="asb-lens-reflection" />
      </div>

      <div className="asb-right">
        <span className="asb-network">5G</span>
        <Signal size={12} className="asb-icon" />
        <Wifi size={12} className="asb-icon" />
        <div className="asb-battery">
          <span className="asb-batt-percent">95%</span>
          <BatteryMedium size={14} className="asb-icon" />
        </div>
      </div>
    </div>
  )
}

export function AndroidNavigationBar() {
  return (
    <div className="android-nav-bar">
      {/* Material Gesture Pill */}
      <div className="android-gesture-pill" />
    </div>
  )
}
