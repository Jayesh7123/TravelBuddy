export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (req.method === 'OPTIONS') return res.status(200).end()
  if (req.method !== 'POST') return res.status(405).json({ ok: false, error: 'Method not allowed' })

  try {
    const messages = Array.isArray(req.body?.messages) ? req.body.messages : []
    if (messages.length === 0) {
      return res.status(400).json({ ok: false, error: 'Messages required' })
    }

    const aiRes = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages,
        model: 'openai',
        seed: Math.floor(Math.random() * 100000)
      })
    })

    const text = await aiRes.text()
    if (!aiRes.ok || !text || text.includes('Free limit reached') || text.includes('Payment Required')) {
      return res.status(502).json({ ok: false, error: `Upstream returned ${aiRes.status}` })
    }

    return res.status(200).json({ ok: true, text: text.trim() })
  } catch (err) {
    return res.status(500).json({ ok: false, error: err.message })
  }
}
