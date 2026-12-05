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

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  if (req.method === 'OPTIONS') return res.status(200).end()

  try {
    const text = (req.query?.text || '').toString()
    const to = (req.query?.to || 'ja').toString()
    if (!text) return res.status(400).json({ ok: false, error: 'Text required' })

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
    }

    if (!translated) return res.status(502).json({ ok: false, error: 'Translation unavailable' })

    const needsRomanization = NON_LATIN_REGEX.test(translated)
    let normalizedRoman = toReadableEnglishLetters(romanized)
    if ((!normalizedRoman || NON_LATIN_REGEX.test(normalizedRoman)) && needsRomanization) {
      const rm = toReadableEnglishLetters(await fetchGoogleRomanization(translated, to))
      if (rm && !NON_LATIN_REGEX.test(rm)) normalizedRoman = rm
    }

    const finalEnglish = needsRomanization
      ? (normalizedRoman && !NON_LATIN_REGEX.test(normalizedRoman) ? normalizedRoman : '')
      : translated

    return res.status(200).json({
      ok: true,
      text,
      translated,
      englishSentence: finalEnglish || normalizedRoman,
      source
    })
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message })
  }
}
