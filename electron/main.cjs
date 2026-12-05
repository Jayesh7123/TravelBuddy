const { app, BrowserWindow, shell } = require('electron')
const http = require('http')
const fs = require('fs')
const path = require('path')
const localFileDb = require('../database/localFileDb.cjs')

const NON_LATIN_REGEX = /[^\u0000-\u024F\u1E00-\u1EFF\s\d.,!?'"():;\-\/₹$€£¥%+*&@#—–’‘“”…¡¿°]/

function toReadableEnglishLetters(str) {
  if (!str) return ''
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim()
}

async function fetchGoogleRomanization(text, sourceLang) {
  if (!text) return ''
  try {
    const rmUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sourceLang || 'auto')}&tl=en&dt=rm&q=${encodeURIComponent(text)}`
    const r = await fetch(rmUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } })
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
  } catch {
    // ignore
  }
  return ''
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2'
}

function startLocalAppServer() {
  const distDir = path.join(__dirname, '..', 'dist')

  const server = http.createServer(async (req, res) => {
    try {
      const urlObj = new URL(req.url, 'http://127.0.0.1')

      // 1. /api/translate
      if (urlObj.pathname === '/api/translate') {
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

        try {
          const googleUrl = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${encodeURIComponent(to)}&dt=t&dt=rm&q=${encodeURIComponent(text)}`
          const gRes = await fetch(googleUrl, { headers: { 'User-Agent': 'Mozilla/5.0' } })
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
        } catch {
          // fallback below
        }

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
          } catch {
            // ignore
          }
        }

        res.setHeader('Content-Type', 'application/json')
        if (translated) {
          const needsRomanization = NON_LATIN_REGEX.test(translated)
          let normalizedRoman = toReadableEnglishLetters(romanized)
          if ((!normalizedRoman || NON_LATIN_REGEX.test(normalizedRoman)) && needsRomanization) {
            const rm = toReadableEnglishLetters(await fetchGoogleRomanization(translated, to))
            if (rm && !NON_LATIN_REGEX.test(rm)) normalizedRoman = rm
          }
          const finalEnglish = needsRomanization
            ? (normalizedRoman && !NON_LATIN_REGEX.test(normalizedRoman) ? normalizedRoman : '')
            : translated

          res.end(JSON.stringify({
            ok: true,
            text,
            translated,
            englishSentence: finalEnglish || normalizedRoman,
            source
          }))
          return
        }

        res.end(JSON.stringify({ ok: false, error: 'No translation response' }))
        return
      }

      // 2. /api/ai
      if (urlObj.pathname === '/api/ai') {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }))
          return
        }
        let rawBody = ''
        for await (const chunk of req) rawBody += chunk
        const parsed = JSON.parse(rawBody || '{}')
        const messages = Array.isArray(parsed.messages) ? parsed.messages : []

        const aiRes = await fetch('https://text.pollinations.ai/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages,
            model: 'openai',
            seed: Math.floor(Math.random() * 100000)
          })
        })

        const aiText = await aiRes.text()
        if (!aiRes.ok || !aiText || aiText.includes('Free limit reached') || aiText.includes('Payment Required')) {
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ ok: false, error: `Upstream ${aiRes.status}` }))
          return
        }

        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ ok: true, text: aiText.trim() }))
        return
      }

      // 3. /api/db — Shared Persistent Accounts, Trips & Favorites Database
      if (urlObj.pathname === '/api/db/users') {
        res.setHeader('Content-Type', 'application/json')
        if (req.method === 'POST') {
          let raw = ''
          for await (const c of req) raw += c
          const body = JSON.parse(raw || '{}')
          const db = localFileDb.mergeUsers(Array.isArray(body.users) ? body.users : [], Boolean(body.replace))
          res.end(JSON.stringify({ ok: true, users: db.users }))
          return
        }
        const db = localFileDb.readDb()
        res.end(JSON.stringify({ ok: true, users: db.users }))
        return
      }

      if (urlObj.pathname === '/api/db/trips') {
        res.setHeader('Content-Type', 'application/json')
        if (req.method === 'POST') {
          let raw = ''
          for await (const c of req) raw += c
          const body = JSON.parse(raw || '{}')
          const db = localFileDb.saveTripsAndFavs({
            trips: body.trips,
            favorites: body.favorites
          })
          res.end(JSON.stringify({ ok: true, trips: db.trips, favorites: db.favorites }))
          return
        }
        const db = localFileDb.readDb()
        res.end(JSON.stringify({ ok: true, trips: db.trips, favorites: db.favorites }))
        return
      }

      if (urlObj.pathname === '/api/db') {
        res.setHeader('Content-Type', 'application/json')
        const db = localFileDb.readDb()
        res.end(JSON.stringify({ ok: true, ...db }))
        return
      }

      // 4. Static SPA assets from dist/
      const cleanPath = decodeURIComponent(urlObj.pathname).replace(/^\/+/, '')
      let targetFile = path.join(distDir, cleanPath || 'index.html')
      if (!targetFile.startsWith(distDir) || !fs.existsSync(targetFile) || fs.statSync(targetFile).isDirectory()) {
        targetFile = path.join(distDir, 'index.html')
      }

      const ext = path.extname(targetFile).toLowerCase()
      res.setHeader('Content-Type', MIME_TYPES[ext] || 'application/octet-stream')
      fs.createReadStream(targetFile).pipe(res)
    } catch (err) {
      res.statusCode = 500
      res.end(err.message)
    }
  })

  return new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address()
      resolve({ server, port: addr.port })
    })
  })
}

let serverHandle = null

async function createWindow() {
  const { server, port } = await startLocalAppServer()
  serverHandle = server

  const mainWindow = new BrowserWindow({
    width: 1320,
    height: 840,
    minWidth: 380,
    minHeight: 620,
    title: 'TravelBuddy AI',
    backgroundColor: '#080D1A',
    icon: path.join(__dirname, 'icon.png'),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  })

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  await mainWindow.loadURL(`http://127.0.0.1:${port}/`)
}

app.whenReady().then(createWindow)

app.on('window-all-closed', () => {
  if (serverHandle) {
    serverHandle.close()
    serverHandle = null
  }
  if (process.platform !== 'darwin') {
    app.quit()
  }
})
