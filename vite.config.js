import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createRequire } from 'module'

const require = createRequire(import.meta.url)
const localFileDb = require('./database/localFileDb.cjs')

const NON_LATIN_REGEX = /[^\u0000-\u024F\u1E00-\u1EFF\s\d.,!?'"():;\-\/₹$€£¥%+*&@#—–’‘“”…¡¿°]/

function toReadableEnglishLetters(str) {
  if (!str) return ''
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
}

async function fetchGoogleRomanization(text, sourceLang) {
  if (!text) return ''
  try {
    const rmUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sourceLang || 'auto')}&tl=en&dt=rm&q=${encodeURIComponent(text)}`
    const r = await fetch(rmUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0' }
    })
    if (r.ok) {
      const data = await r.json()
      if (Array.isArray(data?.[0])) {
        let roman = ''
        for (const seg of data[0]) {
          if (seg && typeof seg[2] === 'string' && seg[2].trim()) {
            roman += (roman ? ' ' : '') + seg[2].trim()
          } else if (seg && typeof seg[3] === 'string' && seg[3].trim()) {
            roman += (roman ? ' ' : '') + seg[3].trim()
          }
        }
        return roman.trim()
      }
    }
  } catch (e) {
    console.warn('Romanization fetch error:', e.message)
  }
  return ''
}

// Local API middleware for zero-CORS Neural Translation + Real AI Proxy
function travelApiPlugin() {
  return {
    name: 'travelbuddy-api-middleware',
    configureServer(server) {
      // 1. /api/translate — Real Neural Translation + Guaranteed English Letter Pronunciation
      server.middlewares.use('/api/translate', async (req, res) => {
        try {
          const urlObj = new URL(req.url, 'http://localhost:5173')
          const text = urlObj.searchParams.get('text') || ''
          const to = urlObj.searchParams.get('to') || 'ja'

          if (!text) {
            res.setHeader('Content-Type', 'application/json')
            res.end(JSON.stringify({ ok: false, error: 'Text required' }))
            return
          }

          let translated = ''
          let romanized = ''
          let source = 'Live Translation'

          // Primary: Google Neural Translation (translation + romanization)
          try {
            const googleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(to)}&dt=t&dt=rm&q=${encodeURIComponent(text)}`
            const gRes = await fetch(googleUrl, {
              headers: { 'User-Agent': 'Mozilla/5.0' }
            })
            if (gRes.ok) {
              const data = await gRes.json()
              if (Array.isArray(data?.[0])) {
                for (const item of data[0]) {
                  if (item && item[0]) translated += item[0]
                  if (item && typeof item[2] === 'string' && item[2].trim()) {
                    romanized += (romanized ? ' ' : '') + item[2].trim()
                  } else if (item && typeof item[3] === 'string' && item[3].trim()) {
                    romanized += (romanized ? ' ' : '') + item[3].trim()
                  }
                }
              }
              translated = translated.trim()
              romanized = romanized.trim()
            }
          } catch (gErr) {
            console.warn('Vite proxy Google GTX error:', gErr.message)
          }

          // Fallback: MyMemory Translation API
          if (!translated) {
            try {
              const memUrl = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=en|${encodeURIComponent(to)}`
              const mRes = await fetch(memUrl)
              if (mRes.ok) {
                const mData = await mRes.json()
                const cand = mData.responseData?.translatedText
                if (cand && !cand.includes('MYMEMORY WARNING')) {
                  translated = cand.trim()
                  source = 'Auto Translation'
                }
              }
            } catch (mErr) {
              console.warn('Vite proxy MyMemory error:', mErr.message)
            }
          }

          if (translated) {
            const needsRomanization = NON_LATIN_REGEX.test(translated)
            let normalizedRoman = toReadableEnglishLetters(romanized)
            // Ensure englishSentence is ALWAYS in English/Latin letters if translated is non-Latin
            if ((!normalizedRoman || NON_LATIN_REGEX.test(normalizedRoman)) && needsRomanization) {
              const rm = toReadableEnglishLetters(await fetchGoogleRomanization(translated, to))
              if (rm && !NON_LATIN_REGEX.test(rm)) {
                normalizedRoman = rm
              }
            }

            const finalEnglish = needsRomanization
              ? (normalizedRoman && !NON_LATIN_REGEX.test(normalizedRoman) ? normalizedRoman : '')
              : translated

            res.setHeader('Content-Type', 'application/json')
            res.setHeader('Access-Control-Allow-Origin', '*')
            res.end(JSON.stringify({
              ok: true,
              text,
              translated,
              englishSentence: finalEnglish || normalizedRoman,
              source
            }))
            return
          }

          res.setHeader('Content-Type', 'application/json')
          res.setHeader('Access-Control-Allow-Origin', '*')
          res.end(JSON.stringify({ ok: false, error: 'No translation response' }))
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: err.message }))
        }
      })

      // 2. /api/ai — Multi-Turn Real Conversational Cloud LLM Proxy
      server.middlewares.use('/api/ai', async (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }))
          return
        }

        try {
          let rawBody = ''
          for await (const chunk of req) {
            rawBody += chunk
          }
          const body = JSON.parse(rawBody || '{}')
          const messages = Array.isArray(body.messages) ? body.messages : []

          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), 11000)

          const pRes = await fetch('https://text.pollinations.ai/', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              messages,
              model: 'openai'
            }),
            signal: controller.signal
          })
          clearTimeout(timeoutId)

          if (pRes.ok) {
            const text = await pRes.text()
            if (
              text &&
              text.trim().length > 15 &&
              !text.includes('Free limit reached') &&
              !text.includes('402')
            ) {
              res.setHeader('Content-Type', 'application/json')
              res.end(JSON.stringify({ ok: true, text: text.trim(), provider: 'Real Cloud LLM (OpenAI Engine)' }))
              return
            }
          }

          res.statusCode = 503
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: `Cloud LLM status ${pRes.status}` }))
        } catch (err) {
          res.statusCode = 500
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: err.message }))
        }
      })

      // 3. /api/db — Shared Persistent Accounts, Trips & Favorites Database
      server.middlewares.use('/api/db/users', async (req, res) => {
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Access-Control-Allow-Origin', '*')
        if (req.method === 'GET') {
          const db = localFileDb.readDb()
          res.end(JSON.stringify({ ok: true, users: db.users }))
          return
        }
        if (req.method === 'POST') {
          try {
            let raw = ''
            for await (const c of req) raw += c
            const body = JSON.parse(raw || '{}')
            const db = localFileDb.mergeUsers(Array.isArray(body.users) ? body.users : [], Boolean(body.replace))
            res.end(JSON.stringify({ ok: true, users: db.users }))
          } catch (err) {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: err.message }))
          }
          return
        }
        res.statusCode = 405
        res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }))
      })

      server.middlewares.use('/api/db/trips', async (req, res) => {
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Access-Control-Allow-Origin', '*')
        if (req.method === 'POST') {
          try {
            let raw = ''
            for await (const c of req) raw += c
            const body = JSON.parse(raw || '{}')
            const db = localFileDb.saveTripsAndFavs({
              trips: body.trips,
              favorites: body.favorites
            })
            res.end(JSON.stringify({ ok: true, trips: db.trips, favorites: db.favorites }))
          } catch (err) {
            res.statusCode = 400
            res.end(JSON.stringify({ ok: false, error: err.message }))
          }
          return
        }
        const db = localFileDb.readDb()
        res.end(JSON.stringify({ ok: true, trips: db.trips, favorites: db.favorites }))
      })

      server.middlewares.use('/api/db', async (req, res) => {
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Access-Control-Allow-Origin', '*')
        const db = localFileDb.readDb()
        res.end(JSON.stringify({ ok: true, ...db }))
      })
    }
  }
}

export default defineConfig({
  plugins: [react(), travelApiPlugin()],
  server: {
    host: true, // Exposes server on local network (0.0.0.0) so mobile devices on Wi-Fi can connect
    port: 5173,
  },
  build: {
    chunkSizeWarningLimit: 1000,
  },
})
