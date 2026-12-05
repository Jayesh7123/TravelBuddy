// ============================================================
// TravelBuddy AI — Production Multi-Provider Real AI Engine
// Priority: Google Gemini API -> Local /api/ai Cloud LLM -> Live Wikivoyage + Conversational Reasoning Engine
// ============================================================

import { getAllPlaces, WORLD_DESTINATIONS, generateItinerary } from '../data/travelData.js'
import { parseTripPrompt, resolveLanguageForCountry, LANGUAGE_META } from './nlpService.js'

const SYSTEM_PROMPT = `You are TravelBuddy AI, an intelligent, empathetic, and deeply knowledgeable personal travel companion and global tour guide.
Guidelines:
1. Direct & Helpful: Answer the traveler's exact question specifically with realistic numbers, day-by-day itineraries, real landmarks, costs in INR (₹) and USD ($), hotel tiers, and local dining.
2. Stay Strictly on the Requested Place & Realistic Days: When the traveler asks for N days in ONE city or place (like Hyderabad, Tirupati, Goa, Munnar, Paris), keep ALL days inside THAT place and genuine nearby day-excursions (never jump to unrelated faraway states). Know real min/ideal/max stay lengths: if N exceeds the realistic max for that single place (e.g., 10+ days in Hyderabad or 7+ days in Tirupati), give the maximum realistic day-by-day itinerary for that place & its immediate surroundings, clearly state the realistic min/max days for that place, and suggest nearby extensions separately.
3. Conversation Continuity: Remember the destination, number of days, traveler count, and budget discussed in earlier messages when answering follow-ups.
4. No Destination Yet: If the traveler asks for an itinerary without naming a country or city, propose 3 concrete real-world routes for their exact duration and ask which to expand.
5. Multilingual: If asked in Telugu, Tamil, Hindi, Malayalam, or any other language, reply fluently in that language.`

const STATE_REGION_MAP = {
  'kerala': { place: 'Kochi', country: 'India', label: 'Kerala (Kochi, Munnar, Alleppey & Varkala)', spots: ['Kochi', 'Munnar', 'Alleppey', 'Wayanad', 'Varkala'] },
  'keralam': { place: 'Kochi', country: 'India', label: 'Kerala (Kochi, Munnar, Alleppey & Varkala)', spots: ['Kochi', 'Munnar', 'Alleppey', 'Wayanad', 'Varkala'] },
  'andhra pradesh': { place: 'Visakhapatnam', country: 'India', label: 'Andhra Pradesh (Visakhapatnam, Araku Valley, Vijayawada & Tirupati)', spots: ['Visakhapatnam', 'Araku Valley', 'Vijayawada', 'Tirupati'] },
  'andhra': { place: 'Visakhapatnam', country: 'India', label: 'Andhra Pradesh (Visakhapatnam, Araku Valley, Vijayawada & Tirupati)', spots: ['Visakhapatnam', 'Araku Valley', 'Vijayawada', 'Tirupati'] },
  'telangana': { place: 'Hyderabad', country: 'India', label: 'Telangana (Hyderabad & Heritage Deccan)', spots: ['Hyderabad'] },
  'tamil nadu': { place: 'Chennai', country: 'India', label: 'Tamil Nadu (Chennai, Madurai, Ooty, Rameswaram & Kanyakumari)', spots: ['Chennai', 'Madurai', 'Ooty', 'Rameswaram', 'Kanyakumari'] },
  'tamilnadu': { place: 'Chennai', country: 'India', label: 'Tamil Nadu (Chennai, Madurai, Ooty, Rameswaram & Kanyakumari)', spots: ['Chennai', 'Madurai', 'Ooty', 'Rameswaram', 'Kanyakumari'] },
  'karnataka': { place: 'Bengaluru', country: 'India', label: 'Karnataka (Bengaluru, Mysore, Coorg & Hampi)', spots: ['Bengaluru', 'Mysore', 'Coorg', 'Hampi'] },
  'maharashtra': { place: 'Mumbai', country: 'India', label: 'Maharashtra (Mumbai & Lonavala)', spots: ['Mumbai', 'Lonavala'] },
  'rajasthan': { place: 'Jaipur', country: 'India', label: 'Rajasthan (Jaipur & Udaipur)', spots: ['Jaipur', 'Udaipur'] },
  'himachal': { place: 'Manali', country: 'India', label: 'Himachal Pradesh (Manali, Shimla & Spiti)', spots: ['Manali', 'Shimla', 'Spiti Valley'] },
  'himachal pradesh': { place: 'Manali', country: 'India', label: 'Himachal Pradesh (Manali, Shimla & Spiti)', spots: ['Manali', 'Shimla', 'Spiti Valley'] },
  'west bengal': { place: 'Kolkata', country: 'India', label: 'West Bengal (Kolkata & Darjeeling)', spots: ['Kolkata', 'Darjeeling'] },
  'gujarat': { place: 'Rann of Kutch', country: 'India', label: 'Gujarat (Rann of Kutch)', spots: ['Rann of Kutch'] },
  'punjab': { place: 'Amritsar', country: 'India', label: 'Punjab (Amritsar)', spots: ['Amritsar'] },
  'uttarakhand': { place: 'Rishikesh', country: 'India', label: 'Uttarakhand (Rishikesh & Valley of Flowers)', spots: ['Rishikesh', 'Valley of Flowers'] },
  'kashmir': { place: 'Ladakh', country: 'India', label: 'Ladakh & Himalayas', spots: ['Ladakh', 'Zanskar Valley'] },
  'ladakh': { place: 'Ladakh', country: 'India', label: 'Ladakh (Leh, Nubra & Zanskar)', spots: ['Ladakh', 'Zanskar Valley'] },
  'meghalaya': { place: 'Shillong', country: 'India', label: 'Meghalaya (Shillong & Cherrapunji)', spots: ['Shillong'] },
  'assam': { place: 'Kaziranga', country: 'India', label: 'Assam (Kaziranga & Brahmaputra)', spots: ['Kaziranga'] },
  'odisha': { place: 'Puri', country: 'India', label: 'Odisha (Puri & Konark)', spots: ['Puri'] },
  'south india': { place: 'Kochi', country: 'India', label: 'South India (Kerala, Chennai, Madurai & Mysore)', spots: ['Kochi', 'Munnar', 'Alleppey', 'Chennai', 'Madurai', 'Mysore'] },
  'north india': { place: 'New Delhi', country: 'India', label: 'North India Golden Triangle (Delhi, Jaipur, Udaipur & Varanasi)', spots: ['New Delhi', 'Jaipur', 'Udaipur', 'Varanasi', 'Rishikesh'] }
}

/**
 * Call Google Gemini API (Supports Gemini 1.5 Flash, 2.0 Flash, 1.5 Pro)
 */
async function callGeminiAI(apiKey, messages) {
  const cleanKey = apiKey.trim()
  if (!cleanKey) throw new Error('API key is empty')

  const userFirstIdx = messages.findIndex(m => m.role === 'user')
  const history = userFirstIdx !== -1 ? messages.slice(userFirstIdx).slice(-10) : [{ role: 'user', content: 'Hello!' }]

  const contents = []
  let lastRole = null

  for (const m of history) {
    const role = m.role === 'user' ? 'user' : 'model'
    const text = (m.content || '').trim()
    if (!text) continue

    if (role === lastRole && contents.length > 0) {
      contents[contents.length - 1].parts[0].text += `\n${text}`
    } else {
      contents.push({ role, parts: [{ text }] })
      lastRole = role
    }
  }

  if (contents.length === 0 || contents[0].role !== 'user') {
    contents.unshift({ role: 'user', parts: [{ text: 'Hello!' }] })
  }

  const candidateModels = [
    'gemini-3.5-flash',
    'gemini-3.5-flash-lite',
    'gemini-flash-latest',
    'gemini-flash-lite-latest',
    'gemini-2.5-flash-lite',
    'gemini-2.0-flash'
  ]

  let lastError = null

  for (const model of candidateModels) {
    try {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${cleanKey}`

      let response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
          contents,
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 2400
          }
        })
      })

      if (!response.ok && response.status === 400) {
        const fallbackContents = JSON.parse(JSON.stringify(contents))
        fallbackContents[0].parts[0].text = `${SYSTEM_PROMPT}\n\n${fallbackContents[0].parts[0].text}`
        response = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: fallbackContents,
            generationConfig: {
              temperature: 0.7,
              maxOutputTokens: 2400
            }
          })
        })
      }

      if (response.ok) {
        const data = await response.json()
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text
        if (text && text.trim()) {
          return text.trim()
        }
      } else {
        const errJson = await response.json().catch(() => ({}))
        lastError = errJson?.error?.message || `HTTP ${response.status}`
      }
    } catch (err) {
      lastError = err.message
    }
  }

  throw new Error(lastError || 'Google Gemini API request failed')
}

function isUsableCloudResponse(text) {
  if (!text) return false
  const cleaned = text.trim()
  if (cleaned.length < 30) return false
  const badSignals = [
    'Free limit reached',
    'Payment Required',
    '<!DOCTYPE',
    '<html',
    'Rate limit',
    'API error',
    '502 Bad Gateway',
    '504 Gateway'
  ]
  return !badSignals.some(sig => cleaned.toLowerCase().includes(sig.toLowerCase()))
}

/**
 * Call Real Cloud LLM via Vite zero-CORS /api/ai proxy first, then direct POST fallback
 */
async function callCloudLLM(messages) {
  const recentMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages.slice(-8).map(m => ({
      role: m.role === 'assistant' ? 'assistant' : 'user',
      content: (m.content || '').trim()
    })).filter(m => m.content)
  ]

  // 1. Local / Hosted API proxy /api/ai (supports mobile app builds via VITE_API_BASE_URL)
  try {
    const apiBase = ((typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE_URL) || '').replace(/\/$/, '')
    const proxyUrl = apiBase
      ? `${apiBase}/api/ai`
      : (typeof window !== 'undefined' && window.location?.protocol?.startsWith('http')
          ? `${window.location.origin}/api/ai`
          : 'http://localhost:5173/api/ai')

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 11000)
    const res = await fetch(proxyUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: recentMessages }),
      signal: controller.signal
    })
    clearTimeout(timer)

    if (res.ok) {
      const data = await res.json().catch(() => null)
      if (data?.text && isUsableCloudResponse(data.text)) {
        return data.text.trim()
      }
    }
  } catch {
    // Proxy unavailable or rate-limited — try direct endpoint
  }

  // 2. Direct Pollinations OpenAI-compatible POST endpoint
  try {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 9000)
    const res = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: recentMessages,
        model: 'openai',
        seed: Math.floor(Math.random() * 100000)
      }),
      signal: controller.signal
    })
    clearTimeout(timer)

    if (res.ok) {
      const text = await res.text()
      if (isUsableCloudResponse(text)) {
        return text.trim()
      }
    }
  } catch {
    // Rate limited or offline
  }

  throw new Error('Cloud LLMs unavailable')
}

/**
 * Fetch real-world place summary from Wikivoyage / Wikipedia REST APIs
 */
async function fetchLivePlaceFacts(query) {
  if (!query || query.length < 2) return null
  const cleanTitle = query
    .replace(/\([^)]*\)/g, '')
    .trim()
    .split(/[,/]/)[0]
    .trim()
    .replace(/\s+/g, '_')

  const endpoints = [
    `https://en.wikivoyage.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTitle)}`,
    `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(cleanTitle)}`
  ]

  for (const url of endpoints) {
    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 3200)
      const res = await fetch(url, { signal: controller.signal })
      clearTimeout(timer)
      if (res.ok) {
        const data = await res.json()
        if (data?.type !== 'disambiguation' && data?.extract && data.extract.length > 45) {
          return {
            title: data.title,
            extract: data.extract,
            source: url.includes('wikivoyage') ? 'Wikivoyage' : 'Wikipedia'
          }
        }
      }
    } catch {
      // Ignore network/timeout failure cleanly
    }
  }
  return null
}

/**
 * Fetch real physical attractions near coordinates via live Wikipedia GeoSearch API
 */
async function fetchLiveGeoSights(lat, lon, excludeTitle = '') {
  if (!lat || !lon) return []
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&list=geosearch&gscoord=${lat}|${lon}&gsradius=18000&gslimit=24&format=json&origin=*`
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 3000)
    const res = await fetch(url, { signal: controller.signal })
    clearTimeout(timer)
    if (!res.ok) return []
    const data = await res.json()
    const items = data?.query?.geosearch || []
    return items
      .map(item => item.title)
      .filter(t =>
        t &&
        t.toLowerCase() !== excludeTitle.toLowerCase() &&
        !/\b(district|constituency|mandal|railway station|airport|road|highway|school|college|hospital|election|wards)\b/i.test(t)
      )
      .slice(0, 18)
  } catch {
    return []
  }
}

const DESTINATION_DURATION_PROFILES = {
  Hyderabad: {
    minDays: 2,
    idealDays: 4,
    maxLocalDays: 6,
    nearbyNote: 'Optionally extend Day 7+ south to **Srisailam Mallikarjuna Temple & Tiger Reserve (~215 km)** or west to **Bidar Heritage Fort (~145 km)**.',
    days: [
      ['Old City Heritage: Charminar, Laad Bazaar & Chowmahalla', 'Start early at **Charminar** & climb the upper gallery overlooking the four arches, then enjoy Irani chai and Osmania biscuits at Nimrah Cafe.', 'Browse bangles and pearls along historic **Laad Bazaar**, then explore the grand courtyards and vintage car pavilion of **Chowmahalla Palace**.', 'Dine in Shah Ali Banda / Tolichowki with authentic Hyderabadi Dum Biryani and double ka meetha.'],
      ['Golconda Fort, Qutb Shahi Tombs & Hussain Sagar', 'Tour **Golconda Fort** early morning (clap acoustic pavilion & Fateh Darwaza summit panorama).', 'Explore the granite domes and gardens of **Qutb Shahi Tombs**, followed by marble views at **Birla Mandir** overlooking **Hussain Sagar Lake**.', 'Take the boat ride to the Hussain Sagar Buddha Statue and stroll **Necklace Road / Tank Bund** lit up at dusk.'],
      ['Museums, Paigah Tombs & Jubilee Hills Cafes', 'Browse global art and heritage collections inside the **Salar Jung Museum** (famous Veiled Rebecca & musical clock).', 'Visit the **Nizam’s Museum (Purani Haveli)** or intricately carved **Paigah Tombs**, then explore crafts at **Shilparamam**.', 'Unwind with sunset coffee & lakeside dining around **Durgam Cheruvu Cable Bridge** and Jubilee Hills.'],
      ['Ramoji Film City / Spiritual & Tech Corridor', 'Full-day immersion at **Ramoji Film City** (live stunt shows, Bahubali & historic film sets, themed gardens) — or visit peaceful **Chilkur Balaji Temple** & **Osman Sagar (Gandipet) Lake**.', 'Explore the indoor studio tours and eco-gardens with an early afternoon lunch inside the complex.', 'Evening street food walk at **Sindhi Colony / Gachibowli** or lakeside sunset stroll at **Khajaguda Hills**.'],
      ['Day Excursion: Warangal Fort & UNESCO Ramappa Temple (~145 km)', 'Depart early for Warangal to tour the towering **Kakatiya Kala Thoranam stone gateways** and **Warangal Fort**.', 'Continue to the **13th-century UNESCO Ramappa Temple**, famed for floating-brick shikhara and carved black basalt pillars.', 'Visit **Thousand Pillar Temple (Hanamkonda)** before driving back to Hyderabad for dinner.'],
      ['Day Excursion: Nagarjuna Sagar Dam & Ananthagiri Hills (~110–150 km)', 'Drive out either to lush **Ananthagiri Hills & Padmanabhaswamy Temple** (Vikarabad) OR **Nagarjuna Sagar Reservoir & Ethipothala Waterfalls**.', 'Scenic nature walk, reservoir viewpoint, and museum visit to **Nagarjunakonda Buddhist ruins**.', 'Return to Hyderabad in the evening for pearl/handloom souvenir shopping and farewell feast.']
    ]
  },
  Tirupati: {
    minDays: 1,
    idealDays: 2,
    maxLocalDays: 4,
    nearbyNote: 'To go beyond 4 days, pair with **Pondicherry (~240 km)** or **Chennai coastal heritage (~135 km)**.',
    days: [
      ['Tirumala Sri Venkateswara Temple Darshan & Sacred Tirthams', 'Begin early in Tirumala for **Sri Venkateswara Swamy Temple** darshan and Srivari Laddu prasadam collection.', 'Visit **Silathoranam** natural rock arch and tranquil **Akasa Ganga & Papavinasam Teertham** viewpoints in the Seshachalam hills.', 'Walk **Srivari Padalu** hilltop at dusk and dine on traditional Andhra thali down in Tirupati.'],
      ['Lower Tirupati Shrines: Padmavathi, Kapila Theertham & ISKCON', 'Morning waterfall & shrine visit at **Kapila Theertham** nestled against the Tirumala cliffs.', 'Seek blessings at **Sri Padmavathi Ammavari Temple (Tiruchanoor)** and **Sri Govindaraja Swamy Temple**.', 'Peaceful evening meditation at **ISKCON Tirupati** and visit the **Regional Science Centre / Deer Park**.'],
      ['Excursion: Chandragiri Fort & Talakona Waterfalls (~15–55 km)', 'Morning drive through dense forest to **Talakona Waterfall** inside Sri Venkateswara National Park.', 'Explore the 11th-century Vijayanagara **Chandragiri Fort & Raja Mahal** museum.', 'Evening leisure dinner and Tirupati local sweets shopping.'],
      ['Excursion: Srikalahasti Rahu-Ketu Shrine (~38 km)', 'Morning drive east to ancient **Srikalahasti Temple**, famed for its Vayu Linga and Kalamkari textile artisans.', 'Browse hand-painted **Kalamkari workshops** along the Swarnamukhi riverbanks.', 'Return to Tirupati for afternoon rest and evening departure.']
    ]
  },
  Visakhapatnam: {
    minDays: 2,
    idealDays: 3,
    maxLocalDays: 5,
    nearbyNote: 'Beyond 5 days, extend north to **Puri & Konark** along the east coast.',
    days: [
      ['RK Beach, Submarine Museum & Kailasagiri Hilltop', 'Sunrise walk along **Ramakrishna (RK) Beach**, then tour the **INS Kursura Submarine Museum** and **TU-142 Aircraft Museum**.', 'Ride the **Kailasagiri ropeway** for sweeping Bay of Bengal coastal views over giant Shiva-Parvati statues.', 'Evening snack crawl along Beach Road for piping-hot muvvala murimixture and coastal seafood.'],
      ['Simhachalam Temple, Rushikonda & Thotlakonda Ruins', 'Morning darshan at hillside **Varaha Lakshmi Narasimha Temple (Simhachalam)**.', 'Explore 2nd-century BCE hilltop Buddhist stupas at **Thotlakonda** and relax by the golden surf at **Rushikonda Beach**.', 'Sunset panorama from **Tenneti Park cliffs** above the crashing waves.'],
      ['Full-Day Scenic Araku Valley & Borra Caves (~115 km)', 'Board the morning **Vistadome train** (or drive) winding through 58 tunnels across the Eastern Ghats to **Araku Valley**.', 'Explore glowing stalactite formations inside **Borra Caves**, **Padmapuram Gardens**, and **Araku Tribal & Coffee Museums**.', 'Return with fresh organic Araku coffee beans for evening coastal dining in Vizag.'],
      ['Yarada Beach, Dolphin’s Nose & Kambalakonda Reserve', 'Morning ferry or harbor drive to **Dolphin’s Nose Lighthouse** and secluded **Yarada Beach** flanked by green cliffs.', 'Afternoon nature canopy trail at **Kambalakonda Wildlife Sanctuary**.', 'Evening shopping at **Jagadamba Centre** for Pochampally weaves and Kondapalli toys.'],
      ['Bheemunipatnam (Bheemili) Heritage Coast & Erra Matti Dibbalu', 'Morning visit to striking red coastal sand formations at **Erra Matti Dibbalu** and Dutch-era cemetery at **Bheemili Beach**.', 'Relaxed seaside lunch overlooking quiet fishing boats along the coastal road.', 'Evening return and harbor-view departure.']
    ]
  },
  Kochi: {
    minDays: 2,
    idealDays: 3,
    maxLocalDays: 5,
    nearbyNote: 'Beyond 5 days, combine smoothly into a 7–10 day Kerala circuit with **Munnar** and **Alleppey**.',
    days: [
      ['Fort Kochi Chinese Fishing Nets & Colonial Heritage', 'Morning walk past iconic **Chinese Fishing Nets** at Vasco da Gama Square and **St. Francis Church**.', 'Explore Portuguese villas along **Princess Street**, **Santa Cruz Basilica**, and street art galleries.', 'Evening classical **Kathakali** performance and fresh Kerala appam-stew dinner.'],
      ['Mattancherry Palace, Jew Town & Harbour Sunset Cruise', 'Tour Dutch-era murals at **Mattancherry Palace**, **Paradesi Synagogue**, and spice shops of **Jew Town**.', 'Coffee break inside heritage **Kashi Art Cafe** and boat ride to **Vypeen / Cherai Beach**.', 'Evening Marine Drive harbour cruise watching container ships and sunset silhouettes.'],
      ['Excursion: Athirappilly Falls or Kumbalanghi Backwater Village', 'Morning trip to **Athirappilly Waterfalls** (Kerala’s grandest cascade) OR eco-village fishing at **Kumbalanghi**.', 'Authentic sadhya lunch on a banana leaf.', 'Evening local spice shopping and sunset walk.'],
      ['Ernakulam Arts, Hill Palace & Cherai Lagoon', 'Morning visit to **Hill Palace Museum** (Tripunithura) & Mangalavanam Bird Sanctuary.', 'Afternoon calm beach afternoon at **Cherai Beach** where backwaters meet the Arabian Sea.', 'Sunset seafood grill by the water.'],
      ['Day Cruise on Vembanad Backwaters & Departure', 'Relaxing half-day shikara or country-boat glide through nearby **Kumarakom / Vaikom canals**.', 'Pick up fresh cardamom, pepper, and banana chips in Broadway Market.', 'Evening transfer to airport/rail terminal.']
    ]
  },
  Munnar: {
    minDays: 2,
    idealDays: 3,
    maxLocalDays: 4,
    nearbyNote: 'Combine with **Alleppey Houseboats (~170 km)** or **Thekkady Wildlife Sanctuary** for a 6–7 day trip.',
    days: [
      ['Eravikulam National Park & Tata Tea Museum', 'Early morning safari inside **Eravikulam National Park** to spot endangered Nilgiri Tahr amid misty shola grass.', 'Learn orthodox tea processing at the **KDHP Tea Museum** and walk bright emerald plantation slopes.', 'Evening hot cardamom tea and spice-market stroll in Munnar town.'],
      ['Top Station, Mattupetty Dam & Kundala Lake', 'Drive past **Mattupetty Dam** (boating & Echo Point) toward sweeping Western Ghats ridges at **Top Station**.', 'Pedal boat on tranquil **Kundala Lake** surrounded by pine valleys.', 'Visit **Attukal Waterfalls** before a cozy highland dinner.'],
      ['Kolukkumalai Sunrise Jeep Safari & Lockhart Gap', '4:30 AM 4x4 jeep climb to **Kolukkumalai Tea Estate** — the world’s highest organic tea plantation above a sea of clouds.', 'Return via panoramic **Lockhart Gap** viewpoint & cardamom spice garden walk.', 'Evening Ayurvedic massage and rest.'],
      ['Chinnar Wildlife & Marayoor Sandalwood Forests', 'Half-day drive through unique **Marayoor sandalwood groves** and ancient megalithic dolmens.', 'Stop by **Lakkam Waterfalls** for crisp mountain air.', 'Final tea shopping before afternoon departure.']
    ]
  },
  Goa: {
    minDays: 3,
    idealDays: 4,
    maxLocalDays: 6,
    nearbyNote: 'Stay longer for relaxation or add **Hampi (~315 km)** / **Gokarna (~140 km)** for days 7–10.',
    days: [
      ['North Goa Forts & Sunset Beaches', 'Explore **Fort Aguada** lighthouse overlooking the Arabian Sea and **Chapora Fort** ramparts.', 'Swim and chill at **Vagator** or **Morjim Beach** shacks.', 'Fresh Goan fish curry, xacuti, and live acoustic sunset at **Anjuna**.'],
      ['Old Goa UNESCO Churches, Fontainhas & Mandovi Cruise', 'Walk Latin-quarter pastel lanes of **Fontainhas (Panjim)** and marvel at **Basilica of Bom Jesus & Se Cathedral**.', 'Lunch at a classic Panjim tavern and visit **Dona Paula** bay.', 'Sunset **Mandovi River** boat ride followed by evening cafes.'],
      ['South Goa Calm Bays: Palolem & Cabo de Rama', 'Head south to cliffside **Cabo de Rama Fort** & secret pebble coves.', 'Kayak across calm turquoise **Palolem Beach** bay.', 'Candlelit beachfront dinner under palm groves.'],
      ['Dudhsagar Falls & Tropical Spice Plantation (~60 km)', 'Morning jeep safari into **Bhagwan Mahavir Sanctuary** to mighty **Dudhsagar Waterfalls**.', 'Guided tour & traditional lunch inside a Ponda organic **Spice Plantation**.', 'Evening return & Anjuna/Arpora market browse.'],
      ['Divar Island Ferry & Quiet North Beaches (Ashwem / Arambol)', 'Ride the local ferry across to sleepy heritage **Divar Island** cycling routes.', 'Relax at calm **Ashwem Beach** or **Arambol Sweet Water Lake**.', 'Drum circle sunset and seafood grill.'],
      ['Colva, Benaulim & Final Beach Leisure', 'Unhurried morning swim at wide white sands of **Benaulim / Agonda**.', 'Pick up cashew feni, bebinca dessert, and Mapusa spices.', 'Airport/station transfer.']
    ]
  }
}

function getPlaceDurationBounds(placeObj, isRegionLevel = false) {
  const name = placeObj?.name || ''
  if (DESTINATION_DURATION_PROFILES[name]) {
    const p = DESTINATION_DURATION_PROFILES[name]
    return { minDays: p.minDays, idealDays: p.idealDays, maxLocalDays: p.maxLocalDays }
  }
  if (isRegionLevel) {
    return { minDays: 4, idealDays: 7, maxLocalDays: 12 }
  }
  const type = (placeObj?.type || '').toLowerCase()
  if (/temple|spiritual|pilgrimage|hidden gem|island|wellness/.test(type)) {
    return { minDays: 1, idealDays: 2, maxLocalDays: 4 }
  }
  if (/beach|hill|mountain|trekking|nature|desert|adventure|wildlife/.test(type)) {
    return { minDays: 2, idealDays: 3, maxLocalDays: 5 }
  }
  return { minDays: 2, idealDays: 4, maxLocalDays: 6 }
}

function detectPlaceAndCountryInText(text, allPlaces) {
  const lower = (text || '').toLowerCase()
  const parsed = parseTripPrompt(text)

  // Check Indian states / regions first so "Kerala" -> Kochi (Kerala), "Andhra" -> Visakhapatnam, etc.
  const regionEntries = Object.entries(STATE_REGION_MAP).sort((a, b) => b[0].length - a[0].length)
  for (const [key, info] of regionEntries) {
    const regex = new RegExp(`\\b${key.replace(/\s+/g, '\\s+')}\\b`, 'i')
    if (regex.test(lower)) {
      return {
        destination: info.label,
        canonicalPlace: info.place,
        countryName: info.country,
        regionSpots: info.spots,
        isRegionLevel: true,
        parsed
      }
    }
  }

  // Exact place match (prefer longest name match e.g., "New Delhi" before "Delhi")
  const sortedPlaces = [...allPlaces].sort((a, b) => b.name.length - a.name.length)
  const matchedPlace = sortedPlaces.find(p => {
    const escaped = p.name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(`\\b${escaped}\\b`, 'i').test(lower)
  })
  if (matchedPlace) {
    return {
      destination: matchedPlace.name,
      canonicalPlace: matchedPlace.name,
      countryName: matchedPlace.country,
      regionSpots: null,
      isRegionLevel: false,
      parsed
    }
  }

  // Country match
  const matchedCountry = Object.keys(WORLD_DESTINATIONS)
    .sort((a, b) => b.length - a.length)
    .find(c => new RegExp(`\\b${c.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(lower))
  if (matchedCountry) {
    const countryPlaces = allPlaces.filter(p => p.country === matchedCountry)
    return {
      destination: countryPlaces[0]?.name || matchedCountry,
      canonicalPlace: countryPlaces[0]?.name || matchedCountry,
      countryName: matchedCountry,
      regionSpots: countryPlaces.map(p => p.name),
      isRegionLevel: true,
      parsed
    }
  }

  if (parsed?.destination) {
    return {
      destination: parsed.destination,
      canonicalPlace: parsed.destination,
      countryName: parsed.country || '',
      regionSpots: null,
      isRegionLevel: false,
      parsed
    }
  }

  // Generic "in <Place>" / "to <Place>" / "visit <Place>" extraction for unlisted real-world destinations
  const customMatch = text.match(/(?:to|in|visit|for|about|explore|plan)\s+([a-zA-Z][a-zA-Z\s-]{2,26})(?:\s+(?:for|under|with|in|on)\b|$|[?!.,])/i)
  if (customMatch) {
    const candidate = customMatch[1].trim()
    const stopWords = new Set(['plan', 'trip', 'days', 'day', 'budget', 'travel', 'itinerary', 'vacation', 'holiday', 'me', 'us', 'people', 'person', 'tour', 'cheap', 'best', 'good'])
    const words = candidate.toLowerCase().split(/\s+/)
    if (!words.every(w => stopWords.has(w)) && words[0] && !stopWords.has(words[0])) {
      const formatted = candidate.replace(/\b\w/g, c => c.toUpperCase())
      return {
        destination: formatted,
        canonicalPlace: formatted,
        countryName: '',
        regionSpots: null,
        isRegionLevel: false,
        parsed
      }
    }
  }

  return { destination: '', canonicalPlace: '', countryName: '', regionSpots: null, isRegionLevel: false, parsed }
}

/**
 * Extract cumulative conversational state across all user messages
 */
function extractConversationContext(messages) {
  const allPlaces = getAllPlaces()
  const userMessages = messages.filter(m => m.role === 'user').map(m => (m.content || '').trim()).filter(Boolean)

  const ctx = {
    destination: '',
    canonicalPlace: '',
    countryName: '',
    regionSpots: null,
    days: null,
    budgetAmount: null,
    budgetString: null,
    budgetTier: null,
    travelers: 2,
    groupType: '',
    lastMsg: userMessages[userMessages.length - 1] || ''
  }

  for (const msg of userMessages) {
    const detected = detectPlaceAndCountryInText(msg, allPlaces)
    if (detected.destination) {
      ctx.destination = detected.destination
      ctx.canonicalPlace = detected.canonicalPlace
      ctx.countryName = detected.countryName
      ctx.regionSpots = detected.regionSpots
      ctx.isRegionLevel = detected.isRegionLevel
    }
    const p = detected.parsed
    if (p) {
      if (p.days) ctx.days = p.days
      if (p.budgetAmount) {
        ctx.budgetAmount = p.budgetAmount
        ctx.budgetString = p.budgetString
      }
      if (p.budgetTier) ctx.budgetTier = p.budgetTier
      if (p.travelers) ctx.travelers = p.travelers
      if (p.groupType) ctx.groupType = p.groupType
    }

    // Extra day pattern like "10 days plan", "for 10 days", "10-day", "a week"
    const dayRegex = msg.match(/\b(\d{1,2})\s*[- ]?(?:days?|nights?|d)\b/i)
    if (dayRegex) {
      ctx.days = Math.min(30, Math.max(1, parseInt(dayRegex[1], 10)))
    } else if (/\b(?:a|one)\s+week\b/i.test(msg)) {
      ctx.days = 7
    } else if (/\bweekend\b/i.test(msg)) {
      ctx.days = 3
    }
  }

  return ctx
}

function buildGenericNoDestinationPlans(days, ctx) {
  const nDays = Math.min(30, Math.max(2, days || 7))
  const nights = nDays - 1
  const travelers = ctx.travelers || 2
  const budgetNote = ctx.budgetString ? ` matched around **${ctx.budgetString}**` : ''

  const phase1 = Math.max(2, Math.round(nDays * 0.35))
  const phase2 = Math.max(2, Math.round(nDays * 0.35))
  const phase3 = Math.max(1, nDays - phase1 - phase2)

  return `### 🗺️ Top 3 Real-World ${nDays}-Day (${nights}-Night) Travel Plans${budgetNote} (${travelers} Travelers)

Since you asked for a **${nDays}-day plan**, here are 3 balanced real-world routes ready to customize right now:

---

#### 1️⃣ Kerala & South India Coast — Nature, Backwaters & Tea Hills 🌴
* **Route:** Kochi (**Days 1–${phase1}**) → Munnar Tea Estates (**Days ${phase1 + 1}–${phase1 + phase2}**) → Alleppey Houseboat & Varkala Cliff (**Days ${phase1 + phase2 + 1}–${nDays}**)
* **Highlights:** Fort Kochi spice streets & Chinese fishing nets, Eravikulam National Park mist trails, private backwater houseboat cruise, sunset cafes on Varkala red cliffs.
* **Estimated Cost:** **₹28,000 – ₹55,000** per person (excluding flights) · Local Language: **Malayalam**

#### 2️⃣ Thailand Island & Culture Loop — Beaches, Temples & Street Markets 🏝️
* **Route:** Bangkok Grand Palace & Night Markets (**Days 1–${phase1}**) → Chiang Mai Mountain Sanctuaries (**Days ${phase1 + 1}–${phase1 + phase2}**) → Krabi / Phuket Island Hopping (**Days ${phase1 + phase2 + 1}–${nDays}**)
* **Highlights:** Chao Phraya river ferry, Doi Suthep sunset view, ethical elephant sanctuary, Railay Beach & Phi Phi snorkel boat trip.
* **Estimated Cost:** **₹55,000 – ₹95,000** per person (including mid-range stays & internal hops) · Local Language: **Thai**

#### 3️⃣ Japan Golden Route — Neon Tokyo, Mt. Fuji & Historic Kyoto 🗾
* **Route:** Tokyo (**Days 1–${phase1}**) → Hakone / Mt. Fuji (**1–2 Days**) → Kyoto & Nara Temples → Osaka Street Food (**Days ${phase1 + phase2 + 1}–${nDays}**)
* **Highlights:** Shibuya Sky & Asakusa, Shinkansen bullet train, Fushimi Inari torii gates, Arashiyama bamboo grove, Dotonbori night food crawl.
* **Estimated Cost:** **₹1,25,000 – ₹2,10,000** per person · Local Language: **Japanese**

---

💬 **Which destination (or budget in ₹ / $) would you like?** Reply with any city or country (for example: *"Expand option 1 for Kerala under 60,000"* or *"Give me ${nDays} days in Visakhapatnam"*), and I will generate the exact day-by-day schedule!`
}

async function buildRichDestinationItinerary({ destination, canonicalPlace, countryName, regionSpots, isRegionLevel, ctx, liveFacts }) {
  const allPlaces = getAllPlaces()
  const requestedDays = ctx.days || 5
  const travelers = ctx.travelers || 2
  const budgetAmount = ctx.budgetAmount
  const budgetStr = ctx.budgetString || (budgetAmount ? `₹${budgetAmount.toLocaleString()}` : null)
  const isBudgetCut = /\b(cheaper|budget|low cost|save money|backpack)\b/i.test(ctx.lastMsg)
  const effectiveBudget = isBudgetCut && budgetAmount ? Math.round(budgetAmount * 0.7) : budgetAmount
  const isLuxury = !isBudgetCut && (ctx.budgetTier === 'luxury' || (effectiveBudget && effectiveBudget >= 150000))

  const primaryPlaceObj = allPlaces.find(p => p.name.toLowerCase() === canonicalPlace.toLowerCase())
  const durationBounds = getPlaceDurationBounds(primaryPlaceObj || { name: canonicalPlace }, isRegionLevel)
  const effectiveDays = Math.min(requestedDays, durationBounds.maxLocalDays)
  const wasCapped = requestedDays > durationBounds.maxLocalDays

  const profile = DESTINATION_DURATION_PROFILES[canonicalPlace]
  let hubPlaces = []

  // Only chain multiple cities when the user requested a region/state/country (e.g. "Kerala", "Andhra Pradesh", "Japan"),
  // NEVER jump to unrelated states when the user asked for a single city like Hyderabad!
  if (isRegionLevel && regionSpots && regionSpots.length > 0) {
    hubPlaces = regionSpots
      .map(name => allPlaces.find(p => p.name.toLowerCase() === name.toLowerCase()))
      .filter(Boolean)
  } else if (isRegionLevel && countryName) {
    hubPlaces = allPlaces.filter(p => p.country.toLowerCase() === countryName.toLowerCase())
  }

  let budgetBreakdown = ''
  if (effectiveBudget) {
    const stayShare = isBudgetCut ? 0.42 : 0.52
    const transitShare = isBudgetCut ? 0.28 : 0.22
    const actShare = 0.16
    const foodShare = 1 - stayShare - transitShare - actShare

    budgetBreakdown = `\n### 💰 Custom Budget Allocation for ${budgetStr}${isBudgetCut ? ' (Cost-Optimized ~30% leaner)' : ''} (${travelers} Travelers):
* ✈️ **Flights / Intercity Trains & Transfers:** ~₹${Math.round(effectiveBudget * transitShare).toLocaleString()}
* 🏨 **Stays (${effectiveDays} Days / ${Math.max(1, effectiveDays - 1)} Nights):** ~₹${Math.round(effectiveBudget * stayShare).toLocaleString()} ${isLuxury ? '(Luxury Boutique / 5-Star Resorts)' : isBudgetCut ? '(Clean Guesthouses & Hostels)' : '(Comfortable 3–4 Star / Boutique Stays)'}
* 🎟️ **Tours, Entry Tickets & Local Transit:** ~₹${Math.round(effectiveBudget * actShare).toLocaleString()}
* 🍲 **Local Dining, Cafes & Reserve Buffer:** ~₹${Math.round(effectiveBudget * foodShare).toLocaleString()}
* 💡 **Per-Person Estimate:** ~₹${Math.round(effectiveBudget / travelers).toLocaleString()}\n`
  }

  const dayPlans = []
  const isMaldives = destination.toLowerCase().includes('maldives') || destination.toLowerCase().includes('male')

  if (isMaldives) {
    const maldivesTemplates = [
      ['Arrival & Overwater Lagoon Check-In', 'Arrive at Velana Airport (Malé) & speedboat/seaplane across turquoise atolls.', 'Settle into your beach or water villa and swim along the shallow reef.', 'Welcome dinner overlooking the sunset ocean horizon.'],
      ['House Reef Snorkeling & Spa Reset', 'Floating breakfast followed by guided reef snorkeling with sea turtles.', 'Afternoon ocean kayak session or Balinese spa treatment.', 'Dolphin-spotting dhoni sunset cruise.'],
      ['Uninhabited Sandbank Picnic', 'Morning speedboat out to a private white-sand cay in crystalline water.', 'Fresh seafood beach grill and underwater photography.', 'Candlelit coastal dining with traditional Boduberu music.'],
      ['Marine Biosphere & Local Island Visit', 'Beginner dive or seabob excursion through coral channels.', 'Hop to a local inhabited island (like Maafushi) for coconut sweets and craft stalls.', 'Stargazing by the pier in zero light pollution.'],
      ['Lagoon Watersports & Leisure', 'Glass-bottom kayak or stand-up paddleboarding over coral gardens.', 'Poolside afternoon tea and shaded hammock reading.', 'Farewell multi-course oceanfront dinner.']
    ]
    for (let i = 1; i <= effectiveDays; i++) {
      const t = maldivesTemplates[i - 1] || [
        `Atoll Exploration & Island Hopping (Day ${i})`,
        'Morning reef swim and coral conservation tour.',
        'Relaxed beach club lunch and tropical fruit tasting.',
        'Twilight beach stroll and breezy seafood terrace dining.'
      ]
      dayPlans.push(`* **Day ${i}: ${t[0]}**\n  * 🌅 *Morning:* ${t[1]}\n  * ☀️ *Afternoon:* ${t[2]}\n  * 🌙 *Evening:* ${t[3]}`)
    }
  } else if (profile && !isRegionLevel) {
    // Authentic city-specific curated schedule + real nearby day excursions
    for (let i = 1; i <= effectiveDays; i++) {
      const t = profile.days[i - 1]
      if (t) {
        dayPlans.push(`* **Day ${i}: ${t[0]}**\n  * 🌅 *Morning:* ${t[1]}\n  * ☀️ *Afternoon:* ${t[2]}\n  * 🌙 *Evening:* ${t[3]}`)
      }
    }
  } else if (hubPlaces.length > 0 && isRegionLevel) {
    // Explicit region/state circuit (e.g. Kerala or Andhra Pradesh or Japan)
    for (let i = 1; i <= effectiveDays; i++) {
      const hubIndex = Math.min(hubPlaces.length - 1, Math.floor(((i - 1) / Math.max(1, effectiveDays)) * Math.min(hubPlaces.length, Math.max(1, Math.ceil(effectiveDays / 2)))))
      const hub = hubPlaces[hubIndex]
      const realPlan = generateItinerary(hub.country || countryName, hub, 1)?.[0]
      const mText = realPlan?.morning?.activity || `Explore top landmarks of ${hub.name}`
      const aText = realPlan?.afternoon?.activity || (hub.desc || `Discover local heritage & culture in ${hub.name}`)
      const eText = realPlan?.evening?.activity || `Evening sunset walk and regional dining in ${hub.name}`

      dayPlans.push(`* **Day ${i}: ${hub.name}${hub.type ? ` (${hub.type})` : ''}**\n  * 🌅 *Morning:* ${mText}\n  * ☀️ *Afternoon:* ${aText}${hub.desc ? ` — ${hub.desc}` : ''}\n  * 🌙 *Evening:* ${eText}`)
    }
  } else {
    // Specific city not in profile: combine verified curated days + live Wikipedia GeoSearch physical landmarks around (lat, lon)!
    const curatedDays = primaryPlaceObj ? generateItinerary(countryName || 'India', primaryPlaceObj, Math.min(effectiveDays, 3)) : []
    const liveSights = primaryPlaceObj ? await fetchLiveGeoSights(primaryPlaceObj.lat, primaryPlaceObj.lon, canonicalPlace) : []

    for (let i = 1; i <= effectiveDays; i++) {
      const idx = i - 1
      const geo1 = liveSights[idx * 3]
      const geo2 = liveSights[idx * 3 + 1]
      const geo3 = liveSights[idx * 3 + 2]
      const cDay = curatedDays[idx]

      if (geo1 && geo2) {
        dayPlans.push(`* **Day ${i}: Exploring ${canonicalPlace} — ${geo1}**\n  * 🌅 *Morning:* Start early at **${geo1}** in ${canonicalPlace} before mid-day crowds build.\n  * ☀️ *Afternoon:* Lunch at a popular local spot followed by **${geo2}**${primaryPlaceObj?.desc && i === 1 ? ` (${primaryPlaceObj.desc})` : ''}.\n  * 🌙 *Evening:* ${geo3 ? `Sunset visit around **${geo3}** and regional dinner.` : `Evening neighborhood walk and traditional local dinner in ${canonicalPlace}.`}`)
      } else if (cDay && cDay.morning?.activity && !cDay.morning.activity.includes('Cultural Tour')) {
        dayPlans.push(`* **Day ${i}: ${cDay.title}**\n  * 🌅 *Morning:* ${cDay.morning.activity} — ${cDay.morning.notes || ''}\n  * ☀️ *Afternoon:* ${cDay.afternoon.activity} — ${cDay.afternoon.notes || ''}\n  * 🌙 *Evening:* ${cDay.evening.activity} — ${cDay.evening.notes || ''}`)
      } else if (i === 1) {
        dayPlans.push(`* **Day 1: Arrival in ${canonicalPlace} & Local Orientation**\n  * 🌅 *Morning:* Arrive in ${canonicalPlace}, check in, and enjoy local breakfast/coffee.\n  * ☀️ *Afternoon:* Explore the core highlights of ${canonicalPlace}${primaryPlaceObj?.desc ? `: ${primaryPlaceObj.desc}` : ''}.\n  * 🌙 *Evening:* Evening bazaar stroll and authentic regional dinner in ${canonicalPlace}.`)
      } else if (i === effectiveDays) {
        dayPlans.push(`* **Day ${i}: Local Crafts in ${canonicalPlace} & Departure**\n  * 🌅 *Morning:* Peaceful morning visit to a scenic park, temple, or lakeside promenade in ${canonicalPlace}.\n  * ☀️ *Afternoon:* Shop for regional handicrafts and snacks near the city center.\n  * 🌙 *Evening:* Head to the railway station/airport in ${canonicalPlace} for departure.`)
      } else {
        dayPlans.push(`* **Day ${i}: ${canonicalPlace} & Nearby Excursions (${i <= 3 ? 'City Sights' : 'Day Trip'})**\n  * 🌅 *Morning:* ${i <= 3 ? `Visit historic monuments and heritage precincts in ${canonicalPlace}.` : `Half-day excursion to scenic hills, lakes, or heritage forts within 40–100 km of ${canonicalPlace}.`}\n  * ☀️ *Afternoon:* Regional culinary trail and local artisan market in ${canonicalPlace}.\n  * 🌙 *Evening:* Golden-hour viewpoint and relaxed evening cafe/dinner in ${canonicalPlace}.`)
      }
    }
  }

  const resolvedLang = resolveLanguageForCountry(countryName || destination, canonicalPlace || destination)
  const langMeta = LANGUAGE_META[resolvedLang] || { name: resolvedLang, code: 'en', flag: '🌐' }
  const destInfo = (countryName && WORLD_DESTINATIONS[countryName]) || {}
  const dailyCostText = primaryPlaceObj?.avgCostPerDay
    ? (primaryPlaceObj.isIndian
        ? `~₹${Math.round(primaryPlaceObj.avgCostPerDay * 84).toLocaleString()}/day (~$${primaryPlaceObj.avgCostPerDay}/day)`
        : `~$${primaryPlaceObj.avgCostPerDay}/day (~₹${Math.round(primaryPlaceObj.avgCostPerDay * 84).toLocaleString()}/day)`)
    : 'Mid-range daily spend varies by season'
  const visaTip = destInfo.visa || 'Verify passport validity (6+ months) and current e-visa or entry guidelines before booking.'
  const currencyTip = destInfo.currency || 'Carry both a zero-forex card and small local cash notes for markets and taxis.'
  const seasonTip = primaryPlaceObj?.bestTime || 'Spring, autumn, or cool dry winter months offer the most comfortable weather.'

  const liveOverviewBlock = liveFacts?.extract
    ? `\n> 🌍 **Real-World Overview (${liveFacts.source} — ${liveFacts.title}):** ${liveFacts.extract}\n`
    : primaryPlaceObj?.desc
      ? `\n> 🌍 **Destination Snapshot:** ${primaryPlaceObj.desc}\n`
      : ''

  const durationAdvisoryBlock = `\n> ⏱️ **Recommended Duration for ${destination}:** Minimum **${durationBounds.minDays} days** · Ideal **${durationBounds.idealDays} days** · Maximum locally (including nearby day trips): **${durationBounds.maxLocalDays} days**.${wasCapped ? `\n> Since you asked for **${requestedDays} days**, here is the complete **maximum ${effectiveDays}-day plan focused strictly on ${destination} and its surrounding area** so there are no filler days or unrelated states.${profile?.nearbyNote ? ` ${profile.nearbyNote}` : ''}` : ''}\n`

  return `### ✈️ Custom ${effectiveDays}-Day Real Travel Plan: ${destination}${countryName && !destination.includes(countryName) ? ` (${countryName})` : ''}
**Group:** ${travelers} Travelers${ctx.groupType ? ` · ${ctx.groupType}` : ''} ${budgetStr ? `· Target Budget: ${budgetStr}` : `· Avg Daily Cost: ${dailyCostText}`}
${durationAdvisoryBlock}${liveOverviewBlock}${budgetBreakdown}
### 🗺️ Day-by-Day Itinerary (${effectiveDays} Days${wasCapped ? ` — Max Realistic Local Stay` : ''}):
${dayPlans.join('\n\n')}

### 💡 Real-World Practical Essentials:
* 🗣️ **Local Place Language:** **${langMeta.flag} ${langMeta.name}** (${langMeta.code.toUpperCase()}) — use the **Language Guide** to translate any custom English phrase into ${langMeta.name} with English-letter pronunciation!
* 🛂 **Entry & Visa:** ${visaTip}
* ☀️ **Best Season:** ${seasonTip}
* 💳 **Currency & Payments:** ${currencyTip}

*Want me to adjust the pace, suggest specific vegetarian restaurants, break down train/flight options, or cut the cost?*`
}

/**
 * Conversational Real-World Travel Intelligence (with multi-turn memory + live Wikivoyage/Wikipedia lookup)
 */
export async function generateRealTravelResponse(messages) {
  const ctx = extractConversationContext(messages)
  const raw = ctx.lastMsg || ''
  const lower = raw.toLowerCase().trim()

  // 1. Conversational multilingual checks
  if (/\b(telugu|తెలుగు|మాట్లాడు)\b/i.test(lower) && !/\b(visit|plan|days|trip|andhra|hyderabad|tirupati|vizag|visakhapatnam)\b/i.test(lower)) {
    return `నమస్కారం! 🙏 ఖచ్చితంగా, మనం తెలుగులోనే మాట్లాడుకోవచ్చు.

నేను మీ **TravelBuddy AI** సహాయకుడిని. మీకు కావాల్సిన ప్రయాణ ప్రణాళిక చెప్పండి:
* 🗺️ ఎన్ని రోజులకైనా పూర్తి రోజువారీ టూర్ ప్లాన్ (Day-by-Day Plan)
* 💰 ఖచ్చితమైన బడ్జెట్ లెక్కలు (₹ మరియు $)
* 🏨 హోటళ్ళు, ట్రాన్స్‌పోర్ట్ మరియు లోకల్ ఫుడ్ సూచనలు

మీరు ఎక్కడికి, ఎన్ని రోజులు మరియు ఎంత బడ్జెట్‌లో వెళ్లాలనుకుంటున్నారో చెప్పండి!`
  }

  if (/\b(tamil|தமிழ்|பேசு)\b/i.test(lower) && !/\b(visit|plan|days|trip|chennai|madurai|ooty|tamil nadu)\b/i.test(lower)) {
    return `வணக்கம்! 🙏 நிச்சயமாக, நாம் தமிழிலேயே பேசலாம்.

நான் உங்கள் **TravelBuddy AI** உதவியாளர். நீங்கள் எத்தனை நாட்கள், எந்த ஊருக்கு பயணம் செய்ய விரும்புகிறீர்கள் என்று சொல்லுங்கள் — முழு திட்டத்தையும் பட்ஜெட்டுடன் தருகிறேன்!`
  }

  if (/\b(hindi|हिंदी|बात)\b/i.test(lower) && !/\b(visit|plan|days|trip|delhi|goa|jaipur|mumbai)\b/i.test(lower)) {
    return `नमस्ते! 🙏 बिल्कुल, हम हिंदी में बात कर सकते हैं।

मैं आपका **TravelBuddy AI** हूँ — बताइए आप कहाँ, कितने दिनों के लिए और किस बजट में घूमने जाना चाहते हैं?`
  }

  // 2. Pure greetings only (don't intercept real questions!)
  if (/^(hi|hello|hey|hola|namaste|vanakkam|namaskaram|gm|good morning|good afternoon|good evening|yo|hii+|helo+)[!.?\s]*$/i.test(lower)) {
    return `Hello! 👋 Great to have you here.

Tell me what kind of trip or travel help you're thinking about — for example:
* *"Give me a 10 days plan"*
* *"Plan a 5-day trip to Kerala under ₹45,000 for 2"*
* *"What vegetarian dishes should I try in Japan?"*

Where would you like to start?`
  }

  const allPlaces = getAllPlaces()
  const turnDetected = detectPlaceAndCountryInText(raw, allPlaces)

  // Check if user is asking a targeted follow-up question (food, budget, flights, packing, weather, visa, language, hotel)
  const isFoodQuery = /\b(food|eat|vegetarian|vegan|restaurant|dish|street food|breakfast|dinner|lunch)\b/i.test(lower)
  const isPackingQuery = /\b(pack|packing|clothes|luggage|carry|checklist|weather|temperature|rain|winter|summer)\b/i.test(lower)
  const isTransportQuery = /\b(flight|train|bus|airport|reach|get there|transit|metro|taxi|cab)\b/i.test(lower)
  const isStayQuery = /\b(hotel|resort|hostel|villa|stay|accommodation|where to stay|area)\b/i.test(lower)
  const isVisaQuery = /\b(visa|passport|currency|money|atm|card|sim|esim|safety|safe)\b/i.test(lower)
  const isLangQuery = /\b(language|speak|phrases|words|translate|pronounce)\b/i.test(lower)
  const isItineraryIntent = /\b(\d{1,2})\s*[- ]?(?:days?|nights?|d)\b|\b(?:a|one)\s+week\b|\bweekend\b|\b(plan|itinerary|trip|tour|schedule|route|cheaper|expand|option)\b/i.test(lower)

  const activeDest = ctx.destination
  const activeCountry = ctx.countryName
  const liveFacts = activeDest ? await fetchLivePlaceFacts(ctx.canonicalPlace || activeDest) : null
  const destInfo = (activeCountry && WORLD_DESTINATIONS[activeCountry]) || {}
  const langName = resolveLanguageForCountry(activeCountry, ctx.canonicalPlace || activeDest)
  const langMeta = LANGUAGE_META[langName] || { name: langName, flag: '🌐', code: 'en' }
  const placeLabel = activeDest || 'International & Indian Trips'

  // 3. Multi-Intent Composition (combines itinerary + food + packing + transit + language seamlessly!)
  const hasSecondaryIntent = isFoodQuery || isPackingQuery || isTransportQuery || isVisaQuery || isStayQuery || isLangQuery
  if (hasSecondaryIntent || (activeDest && isItineraryIntent)) {
    const sections = []

    if (activeDest && (isItineraryIntent || !hasSecondaryIntent)) {
      sections.push(await buildRichDestinationItinerary({
        destination: activeDest,
        canonicalPlace: ctx.canonicalPlace || activeDest,
        countryName: activeCountry,
        regionSpots: ctx.regionSpots,
        isRegionLevel: ctx.isRegionLevel,
        ctx,
        liveFacts
      }))
    } else if (!activeDest && (ctx.days || isItineraryIntent)) {
      sections.push(buildGenericNoDestinationPlans(ctx.days || 10, ctx))
    }

    if (isLangQuery) {
      sections.push(`### 🗣️ Local Language Guide for ${placeLabel}
* **Primary Local Language:** **${langMeta.flag} ${langMeta.name}** (${langMeta.code.toUpperCase()})
* **Tip:** Open the **Language Guide** from Trip Planner or the phrasebook button to translate *any custom sentence* into **${langMeta.name}** with readable **English-letter pronunciation** + voice audio!`)
    }

    if (isFoodQuery) {
      sections.push(`### 🍜 Food & Dining Guide${activeDest ? ` for ${activeDest}` : ''}
* **Local Favorites:** Eat where local families line up during peak lunch/dinner hours for authentic, freshly prepared meals.
* **Vegetarian & Custom Diets:** ${activeCountry === 'India' ? `In ${activeDest || 'India'}, look for *"Pure Veg"* restaurants; use the Language Guide set to **${langMeta.name}** for specific preferences.` : `Use our **Language Guide** set to **${langMeta.flag} ${langMeta.name}** to ask politely about vegetarian meals, meat, fish broth, or allergens.`}
* **Smart Budget Split:** Pair bustling street stalls and local bakeries (₹150–₹500) with one memorable sit-down regional dinner per evening.${!isItineraryIntent && liveFacts?.extract ? `\n\n> 📍 *Local Note:* ${liveFacts.extract}` : ''}`)
    }

    if (isTransportQuery || isVisaQuery || isStayQuery) {
      sections.push(`### 🧭 Travel Logistics${activeDest ? ` for ${placeLabel}` : ''}
* 🛂 **Visa & Entry:** ${destInfo.visa || 'Verify passport validity (6+ months) and current e-Visa or arrival rules.'}
* 💳 **Currency & Payments:** ${destInfo.currency || 'Carry a low-forex card plus local cash bills for transit and street vendors.'}
* 🏨 **Where to Stay:** Book near central transit stations or walkable heritage quarters${activeDest ? ` in ${ctx.canonicalPlace || activeDest}` : ''} to cut daily commute time.
* 🚆 **Getting Around:** Reserve intercity trains or flights early and download offline maps before departure.${!isItineraryIntent && liveFacts?.extract ? `\n\n> 🌍 *Overview:* ${liveFacts.extract}` : ''}`)
    }

    if (isPackingQuery) {
      const rainHint = /\b(rain|monsoon|wet)\b/i.test(lower) ? 'Pack a waterproof rain jacket, quick-dry shoes, and waterproof phone pouch for wet weather.' : 'Pack breathable layers, comfortable walking shoes, and a light weather shell.'
      sections.push(`### 🎒 Smart Packing Checklist${activeDest ? ` for ${activeDest}` : ''}
1. **Documents:** Passport/ID, hotel & ticket confirmations, travel insurance, emergency contacts.
2. **Weather & Clothing:** ${rainHint}
3. **Power & Navigation:** Universal adapter, 10,000mAh power bank, offline Google Maps.
4. **Health Kit:** Electrolytes (ORS), personal medicines, sunscreen, and insect repellent.`)
    }

    if (sections.length > 0) {
      return sections.join('\n\n---\n\n')
    }
  }

  // 4. Itinerary Request WITHOUT a destination yet (e.g. "give me a 10 days plan")
  if (!activeDest && (ctx.days || isItineraryIntent)) {
    return buildGenericNoDestinationPlans(ctx.days || 10, ctx)
  }

  // 5. Destination known cleanly (default single turn)
  if (activeDest) {
    return await buildRichDestinationItinerary({
      destination: activeDest,
      canonicalPlace: ctx.canonicalPlace || activeDest,
      countryName: activeCountry,
      regionSpots: ctx.regionSpots,
      isRegionLevel: ctx.isRegionLevel,
      ctx,
      liveFacts
    })
  }

  // 6. General informational / unknown query: try live Wikivoyage/Wikipedia search on longest meaningful noun phrase
  const words = raw.replace(/[^\w\s-]/g, ' ').trim().split(/\s+/).filter(w => w.length > 3)
  const fallbackTopic = words.slice(-2).join(' ')
  const topicFacts = fallbackTopic ? await fetchLivePlaceFacts(fallbackTopic) : null
  if (topicFacts) {
    return `### 🌍 ${topicFacts.title} — Real-World Travel Overview
${topicFacts.extract}

Want me to turn **${topicFacts.title}** into a custom **${ctx.days || 5}-day itinerary** with budget estimates in ₹ / $ and local language translation? Just say *"Plan a 5-day trip to ${topicFacts.title}"*!`
  }

  // 7. Helpful conversational answer instead of canned brochure
  return `Here is how I can put together a concrete plan right now based on **"${raw}"**:

1. **Pick a Duration & Destination:** Tell me where you'd like to go and for how many days (e.g., *"10 days in Kerala under ₹75,000"* or *"7 days in Japan"*).
2. **Or Let Me Recommend:** Share your rough budget (in ₹ or $), travel month, and vibe (*beaches, mountains, temples, food, or city nightlife*), and I'll propose the best 3 real-world itineraries immediately.

What destination, budget, or travel month are you working with?`
}

// Keep export alias for backward compatibility
export function generateDynamicTravelIntelligence(userPrompt) {
  return buildGenericNoDestinationPlans(5, { lastMsg: userPrompt || '' })
}

/**
 * Master AI Query function
 * Tries User Gemini Key -> /api/ai Cloud LLM -> Live Wikivoyage & Conversational Travel Reasoning Engine
 */
export async function askTravelAI(messages) {
  const userGeminiKey = (
    (typeof localStorage !== 'undefined' ? localStorage.getItem('tb-gemini-key') : '') ||
    (typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env.VITE_GEMINI_API_KEY : '') ||
    ''
  ).trim()

  // 1. Try Google Gemini API if key is present
  if (userGeminiKey && userGeminiKey.length > 10) {
    try {
      const geminiResult = await callGeminiAI(userGeminiKey, messages)
      return { text: geminiResult, provider: 'Google Gemini' }
    } catch (err) {
      console.warn('Gemini API call failed, attempting Cloud LLM:', err.message)
    }
  }

  // 2. Try Real Cloud LLM (Multi-turn via /api/ai or direct POST)
  try {
    const cloudResult = await callCloudLLM(messages)
    return { text: cloudResult, provider: 'TravelBuddy AI' }
  } catch (err) {
    console.warn('Cloud LLM unavailable, using Conversational Live Travel Engine:', err.message)
  }

  // 3. Live Wikivoyage + Conversational Real Travel Engine
  const smartReply = await generateRealTravelResponse(messages)
  return {
    text: smartReply,
    provider: 'TravelBuddy Assistant'
  }
}
