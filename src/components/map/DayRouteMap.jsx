import { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Navigation, Globe, ExternalLink, MapPin, Layers } from 'lucide-react'
import { getDayLandmarkStops } from '../../data/destinationStopsData'
import './MapStyles.css'

export default function DayRouteMap({ place, day }) {
  const mapContainerRef = useRef(null)
  const mapInstanceRef = useRef(null)
  // 'route' (Interactive map with 3 connected pins) | 'satellite' (Photographic satellite) | 'google' (Google Maps live)
  const [viewType, setViewType] = useState('route')

  const baseLat = place?.lat || 43.6532
  const baseLon = place?.lon || -79.3832

  // Fetch authentic connected landmarks for this specific day
  const landmarks = getDayLandmarkStops(place?.name, day.day, baseLat, baseLon, place?.country)

  const stops = [
    {
      num: 1,
      time: 'Morning',
      emoji: '🌅',
      name: landmarks.morning.name,
      query: landmarks.morning.query,
      notes: day.morning?.notes || day.morning?.activity || '',
      lat: landmarks.morning.lat,
      lon: landmarks.morning.lon,
      color: '#F59E0B',
    },
    {
      num: 2,
      time: 'Afternoon',
      emoji: '☀️',
      name: landmarks.afternoon.name,
      query: landmarks.afternoon.query,
      notes: day.afternoon?.notes || day.afternoon?.activity || '',
      lat: landmarks.afternoon.lat,
      lon: landmarks.afternoon.lon,
      color: '#2563EB',
    },
    {
      num: 3,
      time: 'Evening',
      emoji: '🌙',
      name: landmarks.evening.name,
      query: landmarks.evening.query,
      notes: day.evening?.notes || day.evening?.activity || '',
      lat: landmarks.evening.lat,
      lon: landmarks.evening.lon,
      color: '#8B5CF6',
    },
  ]

  useEffect(() => {
    if (viewType === 'google') return
    const container = mapContainerRef.current
    if (!container || !place) return

    let map = null
    let timer = null

    // 1. Safely remove previous instance and clear DOM tracking ID
    if (mapInstanceRef.current) {
      try {
        mapInstanceRef.current.remove()
      } catch (e) {
        // ignore
      }
      mapInstanceRef.current = null
    }
    if (container._leaflet_id) {
      delete container._leaflet_id
    }

    try {
      // 2. Initialize Leaflet map
      map = L.map(container, {
        center: [baseLat, baseLon],
        zoom: 12,
        zoomControl: true,
        scrollWheelZoom: false,
      })
      mapInstanceRef.current = map

      if (viewType === 'satellite') {
        // 🛰️ Real High-Resolution Satellite Photography
        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
          attribution: '&copy; Esri &copy; Earthstar Geographics',
          maxZoom: 19,
        }).addTo(map)

        L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
          maxZoom: 19,
        }).addTo(map)
      } else {
        // 🗺️ Real Street Map (OpenStreetMap: 100% free, reliable, no API key, no watermarks)
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
          maxZoom: 19,
        }).addTo(map)
      }

      // 3. Numbered Marker Pins for each of the 3 day stops
      stops.forEach(s => {
        const pin = L.divIcon({
          className: 'custom-map-marker',
          html: `<div class="marker-pin step-pin" style="background: ${s.color};">
                  <span>${s.num}</span>
                 </div>`,
          iconSize: [28, 28],
          iconAnchor: [14, 14],
          popupAnchor: [0, -14],
        })

        const marker = L.marker([s.lat, s.lon], { icon: pin }).addTo(map)
        marker.bindPopup(`
          <div class="map-popup-card">
            <div class="badge badge-cyan" style="margin-bottom: 4px;">${s.emoji} Stop ${s.num}: ${s.time}</div>
            <strong>${s.name}</strong>
            <p>${s.notes}</p>
          </div>
        `)
      })

      // 4. Connect the 3 stops with a colored route polyline: 1 ➔ 2 ➔ 3
      const routePoints = stops.map(s => [s.lat, s.lon])
      L.polyline(routePoints, {
        color: '#0284C7',
        weight: 4.5,
        opacity: 0.95,
        dashArray: '6, 6',
      }).addTo(map)

      // 5. Bounds fitting with size refresh
      timer = setTimeout(() => {
        if (mapInstanceRef.current) {
          mapInstanceRef.current.invalidateSize()
          const bounds = L.latLngBounds(routePoints)
          if (bounds.isValid()) {
            mapInstanceRef.current.fitBounds(bounds, { padding: [35, 35], maxZoom: 15 })
          }
        }
      }, 200)

    } catch (err) {
      console.error('DayRouteMap initialization error:', err)
    }

    // 6. Cleanup
    return () => {
      if (timer) clearTimeout(timer)
      if (mapInstanceRef.current) {
        try {
          mapInstanceRef.current.remove()
        } catch (e) {
          // ignore
        }
        mapInstanceRef.current = null
      }
      if (container && container._leaflet_id) {
        delete container._leaflet_id
      }
    }
  }, [place, day, viewType, baseLat, baseLon])

  // Official multi-stop connected directions URL for Google Maps (Stop 1 -> Stop 2 -> Stop 3)
  const googleMapsConnectedRouteUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(landmarks.morning.query)}&destination=${encodeURIComponent(landmarks.evening.query)}&waypoints=${encodeURIComponent(landmarks.afternoon.query)}`

  // Direct embed with start to end directions
  const googleMapsDirectionsEmbedUrl = `https://maps.google.com/maps?saddr=${encodeURIComponent(landmarks.morning.query)}&daddr=${encodeURIComponent(landmarks.evening.query)}&output=embed`

  return (
    <div className="day-route-map-block glass">
      <div className="drm-header">
        <div className="drm-title-group">
          <div className="badge badge-cyan">
            <Navigation size={11} /> Day {day.day} Connected Route (3 Stops)
          </div>
          <span className="drm-subtitle">
            1️⃣ {landmarks.morning.name.split('/')[0].slice(0, 20)} ➔ 2️⃣ {landmarks.afternoon.name.split('&')[0].slice(0, 18)} ➔ 3️⃣ {landmarks.evening.name.split('&')[0].slice(0, 18)}
          </span>
        </div>

        {/* View Switcher & Google Maps Action */}
        <div className="drm-actions-row">
          <div className="drm-layer-controls">
            <button
              type="button"
              className={`drm-layer-btn ${viewType === 'route' ? 'active' : ''}`}
              onClick={() => setViewType('route')}
              title="Interactive Route Map with all 3 connected pins"
            >
              🗺️ Connected Stops
            </button>
            <button
              type="button"
              className={`drm-layer-btn ${viewType === 'satellite' ? 'active' : ''}`}
              onClick={() => setViewType('satellite')}
              title="Real Photographic Satellite View"
            >
              🛰️ Satellite
            </button>
            <button
              type="button"
              className={`drm-layer-btn ${viewType === 'google' ? 'active' : ''}`}
              onClick={() => setViewType('google')}
              title="Google Maps Live View"
            >
              🌐 Google Maps
            </button>
          </div>

          {/* Prominent Google Maps Multi-Stop Route Button */}
          <a
            href={googleMapsConnectedRouteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary drm-open-gmaps-btn"
            title="Open all 3 places connected in Google Maps App"
          >
            <ExternalLink size={12} /> Open in Google Maps ↗
          </a>
        </div>
      </div>

      {/* Map Content: Connected Route Map (Shows 3 pins) OR Google Maps Embed */}
      {viewType === 'google' ? (
        <div className="real-google-map-wrap">
          <iframe
            src={googleMapsDirectionsEmbedUrl}
            className="real-google-map-iframe"
            title={`Day ${day.day} Google Maps: ${landmarks.morning.name} to ${landmarks.evening.name}`}
            loading="lazy"
          />
        </div>
      ) : (
        <div ref={mapContainerRef} className="drm-map-container" />
      )}

      {/* Sequential Stop Route Bar with Real Landmark Names */}
      <div className="drm-steps-bar">
        <div className="drm-step">
          <span className="drm-step-badge stop-1">1</span>
          <span className="drm-step-label">🌅 {landmarks.morning.name}</span>
        </div>
        <span className="drm-arrow">➔ (~15 min) ➔</span>
        <div className="drm-step">
          <span className="drm-step-badge stop-2">2</span>
          <span className="drm-step-label">☀️ {landmarks.afternoon.name}</span>
        </div>
        <span className="drm-arrow">➔ (~20 min) ➔</span>
        <div className="drm-step">
          <span className="drm-step-badge stop-3">3</span>
          <span className="drm-step-label">🌙 {landmarks.evening.name}</span>
        </div>
      </div>
    </div>
  )
}
