// ============================================================
// TravelBuddy AI — Real-time Weather Service (Open-Meteo Free API)
// ============================================================

const WEATHER_CODE_MAP = {
  0:  { desc: 'Clear Sky', icon: '☀️' },
  1:  { desc: 'Mainly Clear', icon: '🌤️' },
  2:  { desc: 'Partly Cloudy', icon: '⛅' },
  3:  { desc: 'Overcast', icon: '☁️' },
  45: { desc: 'Foggy', icon: '🌫️' },
  48: { desc: 'Depositing Rime Fog', icon: '🌫️' },
  51: { desc: 'Light Drizzle', icon: '🌦️' },
  53: { desc: 'Moderate Drizzle', icon: '🌧️' },
  55: { desc: 'Dense Drizzle', icon: '🌧️' },
  61: { desc: 'Slight Rain', icon: '🌦️' },
  63: { desc: 'Moderate Rain', icon: '🌧️' },
  65: { desc: 'Heavy Rain', icon: '🌧️' },
  71: { desc: 'Slight Snow', icon: '🌨️' },
  73: { desc: 'Moderate Snow', icon: '❄️' },
  75: { desc: 'Heavy Snow', icon: '❄️' },
  80: { desc: 'Rain Showers', icon: '🌦️' },
  81: { desc: 'Heavy Showers', icon: '🌧️' },
  95: { desc: 'Thunderstorm', icon: '⛈️' },
  96: { desc: 'Thunderstorm with Hail', icon: '⛈️' },
}

const cache = new Map()

export async function fetchLiveWeather(lat, lon) {
  if (!lat || !lon) return null

  const key = `${lat.toFixed(2)},${lon.toFixed(2)}`
  const cached = cache.get(key)
  if (cached && Date.now() - cached.timestamp < 15 * 60 * 1000) {
    return cached.data
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`
    const res = await fetch(url)
    if (!res.ok) return null
    const json = await res.json()
    const current = json.current_weather

    if (!current) return null

    const codeInfo = WEATHER_CODE_MAP[current.weathercode] || { desc: 'Fair', icon: '🌤️' }
    const result = {
      tempC: Math.round(current.temperature),
      tempF: Math.round((current.temperature * 9) / 5 + 32),
      windSpeed: current.windspeed,
      condition: codeInfo.desc,
      icon: codeInfo.icon,
      isDay: current.is_day === 1,
    }

    cache.set(key, { data: result, timestamp: Date.now() })
    return result
  } catch (err) {
    console.warn('Weather fetch error:', err)
    return null
  }
}
