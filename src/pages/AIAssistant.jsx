import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import {
  Sparkles, Send, Mic, MicOff, Plus, MapPin, ArrowRight,
  Key, ShieldCheck, ExternalLink, Check, Trash2, Globe, Plane,
  Volume2, VolumeX, Copy, BookmarkPlus
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { getAllPlaces } from '../data/travelData'
import { askTravelAI } from '../services/aiService'
import { useTrips } from '../context/TripContext'
import toast from 'react-hot-toast'
import './AIAssistant.css'

const FEATURED_SUGGESTIONS = [
  '🎒 Plan a 3-day budget trip to Goa under ₹6,000',
  '🌸 Best 7-day itinerary for Japan in Cherry Blossom season',
  '🏔️ Top 5 hidden gems in Himachal Pradesh for trekking',
  '🍛 Must-try street food & vegetarian cafes in South India',
  '🏝️ Affordable islands in Thailand & Bali for 10 days',
  '🧳 Packing checklist & weather guide for Europe in winter',
]

// Inline Markdown Parser
function renderInline(str) {
  if (!str) return null
  const regex = /(\*\*.*?\*\*|\*.*?\*|`.*?`)/g
  const splits = str.split(regex)

  return splits.map((segment, i) => {
    if (segment.startsWith('**') && segment.endsWith('**')) {
      return <strong key={i}>{segment.slice(2, -2)}</strong>
    }
    if (segment.startsWith('*') && segment.endsWith('*') && segment.length > 2) {
      return <em key={i}>{segment.slice(1, -1)}</em>
    }
    if (segment.startsWith('`') && segment.endsWith('`')) {
      return <code key={i} className="ai-md-code">{segment.slice(1, -1)}</code>
    }
    return segment
  })
}

function MarkdownView({ text }) {
  if (!text) return null
  const lines = text.split('\n')

  return (
    <div className="ai-markdown-content">
      {lines.map((line, idx) => {
        const trimmed = line.trim()
        if (line.startsWith('### ')) {
          return <h3 key={idx} className="ai-md-h3">{renderInline(line.replace('### ', ''))}</h3>
        }
        if (line.startsWith('#### ')) {
          return <h4 key={idx} className="ai-md-h4">{renderInline(line.replace('#### ', ''))}</h4>
        }
        if (line.startsWith('## ')) {
          return <h2 key={idx} className="ai-md-h2">{renderInline(line.replace('## ', ''))}</h2>
        }
        if (trimmed.startsWith('* ') || trimmed.startsWith('- ')) {
          const content = trimmed.replace(/^[\*\-]\s+/, '')
          return (
            <div key={idx} className="ai-md-bullet">
              <span className="bullet-dot">•</span>
              <span>{renderInline(content)}</span>
            </div>
          )
        }
        const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/)
        if (numMatch) {
          return (
            <div key={idx} className="ai-md-bullet">
              <span className="bullet-num">{numMatch[1]}.</span>
              <span>{renderInline(numMatch[2])}</span>
            </div>
          )
        }
        if (!trimmed) {
          return <div key={idx} className="ai-md-gap" />
        }
        return <p key={idx} className="ai-md-p">{renderInline(line)}</p>
      })}
    </div>
  )
}

function Message({ msg, onPlanPlace, onSavePlace, onSpeak, isSpeaking, onCopy }) {
  return (
    <div className={`message ${msg.role}`}>
      {msg.role === 'assistant' && (
        <div className="msg-avatar">
          <Sparkles size={14} />
        </div>
      )}
      <div className="msg-bubble">
        {msg.role === 'assistant' ? (
          <MarkdownView text={msg.content} />
        ) : (
          <p>{msg.content}</p>
        )}

        {/* Matched Places quick actions */}
        {msg.matchedPlaces && msg.matchedPlaces.length > 0 && (
          <div className="msg-matched-places">
            <span className="matched-places-title">📍 Detected Destinations:</span>
            <div className="matched-places-list">
              {msg.matchedPlaces.map(p => (
                <div key={p.name} className="matched-place-chip glass">
                  <div className="mp-info">
                    <strong>{p.name}</strong>
                    <span>{p.country} · ${p.avgCostPerDay}/day</span>
                  </div>
                  <div className="mp-actions">
                    <button
                      className="btn btn-primary mp-plan-btn"
                      onClick={() => onPlanPlace(p)}
                      title="Open in Trip Planner"
                    >
                      <Plane size={11} /> Plan Trip
                    </button>
                    <button
                      className="btn btn-ghost mp-save-btn"
                      onClick={() => onSavePlace(p)}
                      title="Quick Save to My Trips"
                    >
                      <BookmarkPlus size={12} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="msg-meta-row">
          <div className="msg-tools">
            {msg.role === 'assistant' && (
              <>
                <button
                  className={`btn-icon-subtle ${isSpeaking ? 'active-speaking' : ''}`}
                  onClick={() => onSpeak(msg.id, msg.content)}
                  title={isSpeaking ? 'Stop speaking' : 'Read aloud'}
                >
                  {isSpeaking ? <VolumeX size={12} /> : <Volume2 size={12} />}
                </button>
                <button
                  className="btn-icon-subtle"
                  onClick={() => onCopy(msg.content)}
                  title="Copy response"
                >
                  <Copy size={12} />
                </button>
              </>
            )}
            {msg.provider && (
              <span className="msg-provider-tag">⚡ {msg.provider}</span>
            )}
          </div>
          <span className="msg-time">{msg.time}</span>
        </div>
      </div>
    </div>
  )
}

export default function AIAssistant() {
  const navigate = useNavigate()
  const { saveTrip } = useTrips()
  const allPlaces = useRef(getAllPlaces()).current

  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "Hello! How can I help you with your travel plans today? 🌍",
      time: 'Just now',
      provider: 'TravelBuddy Assistant',
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [showKeyModal, setShowKeyModal] = useState(false)
  const [customKey, setCustomKey] = useState(() => localStorage.getItem('tb-gemini-key') || '')
  const [isListening, setIsListening] = useState(false)
  const [speakingId, setSpeakingId] = useState(null)

  const bottomRef = useRef(null)
  const inputRef = useRef(null)
  const recognitionRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  // Stop speaking when unmounted
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel()
    }
  }, [])

  // Speech Recognition (Voice Input)
  const toggleListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      toast.error('Voice input is not supported in this browser. Please try Google Chrome or Edge.')
      return
    }

    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      return
    }

    try {
      const recognition = new SpeechRecognition()
      recognitionRef.current = recognition
      recognition.continuous = false
      recognition.interimResults = false
      recognition.lang = 'en-US'

      recognition.onstart = () => {
        setIsListening(true)
        toast('Listening… Speak now 🎙️', { icon: '🎙️' })
      }

      recognition.onresult = (e) => {
        const transcript = e.results[0][0].transcript
        setInput(prev => (prev ? `${prev} ${transcript}` : transcript))
        setIsListening(false)
      }

      recognition.onerror = (e) => {
        console.warn('Speech recognition error:', e)
        setIsListening(false)
        toast.error('Could not capture speech. Please try again.')
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognition.start()
    } catch (err) {
      console.error('Speech recognition start failed:', err)
      setIsListening(false)
    }
  }

  // Text to Speech
  const speakMessage = (id, text) => {
    if (!window.speechSynthesis) {
      toast.error('Speech synthesis not supported in this browser.')
      return
    }

    if (speakingId === id) {
      window.speechSynthesis.cancel()
      setSpeakingId(null)
      return
    }

    window.speechSynthesis.cancel()
    const cleanText = text.replace(/[*#`_]/g, '').trim()
    const utterance = new SpeechSynthesisUtterance(cleanText)
    utterance.rate = 1.0
    utterance.pitch = 1.0
    utterance.onend = () => setSpeakingId(null)
    utterance.onerror = () => setSpeakingId(null)
    setSpeakingId(id)
    window.speechSynthesis.speak(utterance)
  }

  // Copy message
  const copyMessage = (text) => {
    navigator.clipboard.writeText(text)
    toast.success('Copied to clipboard! 📋')
  }

  // Detect genuine destination mentions in user prompt or dedicated guide
  const findMentionedPlaces = (userText, responseText) => {
    const lowerUser = (userText || '').toLowerCase().trim()
    
    // Ignore casual small talk, greetings, language requests, and thank-yous
    const isCasual = /^(hi|hello|hey|hola|namaste|vanakkam|good morning|good evening|how are you|who are you|thanks|thank you|ok|cool|telugu|tamil|hindi|kannada)\b/i.test(lowerUser)
    if (isCasual) return []

    // 1. Direct matches in what the user asked
    const directUserMatches = allPlaces.filter(p =>
      lowerUser.includes(p.name.toLowerCase())
    )
    if (directUserMatches.length > 0) {
      return directUserMatches.slice(0, 3)
    }

    // 2. Or if AI returned a dedicated destination guide for a specific place
    if (responseText && responseText.includes('### 🌍')) {
      const guideMatches = allPlaces.filter(p => responseText.includes(p.name))
      if (guideMatches.length > 0) return guideMatches.slice(0, 2)
    }

    return []
  }

  const handlePlanPlace = (place) => {
    navigate('/plan', {
      state: { preCountry: place.country, prePlace: place.name }
    })
  }

  const handleSavePlace = (place) => {
    saveTrip({
      destination: place.name,
      country: place.country,
      days: 5,
      travelers: 2,
      budget: 'mid',
      grandTotal: place.avgCostPerDay * 5 * 2,
      status: 'upcoming',
      dates: 'Upcoming trip',
      place: place,
    })
    toast.success(`${place.name} added to My Trips! 🗺️`, { icon: '✈️' })
  }

  const sendMessage = async (text) => {
    const userText = text || input.trim()
    if (!userText || loading) return

    const userMsg = {
      id: Date.now(),
      role: 'user',
      content: userText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }

    const nextMessages = [...messages, userMsg]
    setMessages(nextMessages)
    setInput('')
    setLoading(true)

    try {
      const response = await askTravelAI(nextMessages)
      const matched = findMentionedPlaces(userText, response.text)

      const assistantMsg = {
        id: Date.now() + 1,
        role: 'assistant',
        content: response.text,
        provider: response.provider,
        matchedPlaces: matched,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      }

      setMessages(prev => [...prev, assistantMsg])
    } catch (err) {
      console.error('Chat error:', err)
      setMessages(prev => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: "I'm having a momentary connection glitch. Let me know what you need again!",
          provider: 'Offline Engine',
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ])
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const saveGeminiKey = () => {
    if (customKey.trim()) {
      localStorage.setItem('tb-gemini-key', customKey.trim())
      toast.success('Gemini API key saved! Live AI will use your key.')
    } else {
      localStorage.removeItem('tb-gemini-key')
      toast('Using built-in Free Cloud AI.', { icon: '☁️' })
    }
    setShowKeyModal(false)
  }

  return (
    <div className="ai-page">
      {/* Sidebar */}
      <aside className="ai-sidebar glass">
        <div className="ai-sidebar-header">
          <div className="ai-brand">
            <div className="ai-brand-icon"><Sparkles size={16} /></div>
            <div>
              <div className="ai-brand-name">TravelBuddy AI</div>
              <div className="ai-brand-status">
                <span className="status-dot" /> {customKey ? 'Gemini Connected' : 'Assistant Active'}
              </div>
            </div>
          </div>

          <div className="ai-header-buttons">
            <button
              className="btn btn-primary new-chat-btn"
              onClick={() => {
                setMessages([{
                  id: Date.now(),
                  role: 'assistant',
                  content: "Hello! Where would you like to travel next? Ask for custom plans, budgets, or tips in any language. 🌍",
                  time: 'Just now',
                  provider: 'TravelBuddy Assistant',
                }])
                toast('New chat started!', { icon: '✨' })
              }}
            >
              <Plus size={14} /> New Chat
            </button>

            <button
              className="btn btn-ghost ai-key-btn"
              onClick={() => setShowKeyModal(true)}
              title="Configure AI API Key"
            >
              <Key size={13} /> {customKey ? 'Gemini Key ✓' : 'AI Settings'}
            </button>
          </div>
        </div>

        {/* Try asking suggestions */}
        <div className="ai-sidebar-section">
          <div className="ai-section-label">Popular Travel Ideas</div>
          {FEATURED_SUGGESTIONS.map((s, i) => (
            <button
              key={i}
              className="suggestion-pill"
              onClick={() => sendMessage(s)}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Model info banner */}
        <div className="ai-model-badge glass">
          <Globe size={13} style={{ color: 'var(--accent-cyan)' }} />
          <span>Real-time conversational AI · Multi-lingual & Custom Budgets</span>
        </div>
      </aside>

      {/* Chat Area */}
      <div className="ai-chat">
        {messages.length === 1 && (
          <div className="ai-welcome">
            <div className="ai-welcome-icon">
              <Sparkles size={32} />
            </div>
            <h2 className="ai-welcome-title">Where would you like to travel?</h2>
            <p className="ai-welcome-sub">
              Ask about destinations, custom itineraries, budgets, local cuisine, or travel advice.
            </p>
            <div className="ai-suggestions-grid">
              {FEATURED_SUGGESTIONS.slice(0, 4).map((s, i) => (
                <button
                  key={i}
                  className="ai-suggestion-card glass"
                  onClick={() => sendMessage(s)}
                >
                  <span>{s}</span>
                  <ArrowRight size={13} />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="messages-list">
          {messages.map(msg => (
            <Message
              key={msg.id}
              msg={msg}
              onPlanPlace={handlePlanPlace}
              onSavePlace={handleSavePlace}
              onSpeak={speakMessage}
              isSpeaking={speakingId === msg.id}
              onCopy={copyMessage}
            />
          ))}

          {loading && (
            <div className="message assistant">
              <div className="msg-avatar"><Sparkles size={14} /></div>
              <div className="msg-bubble typing-bubble">
                <div className="typing-dots">
                  <span /><span /><span />
                </div>
                <span className="typing-label">Consulting Live Travel Intelligence…</span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Chat Input */}
        <div className="chat-input-wrap glass">
          <textarea
            ref={inputRef}
            className="chat-textarea"
            placeholder="Ask anything or just say hello! (Press Enter to send)"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
          />
          <div className="chat-actions">
            <button
              className={`btn-icon ${isListening ? 'listening-pulse' : ''}`}
              onClick={toggleListening}
              title={isListening ? 'Stop listening' : 'Speak using microphone'}
            >
              {isListening ? <MicOff size={16} style={{ color: '#EF4444' }} /> : <Mic size={16} />}
            </button>
            <button
              className={`btn btn-primary send-btn ${!input.trim() || loading ? 'disabled' : ''}`}
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
            >
              <Send size={15} /> Send
            </button>
          </div>
        </div>
      </div>

      {/* AI Key Configuration Modal */}
      {showKeyModal && createPortal(
        <div className="ai-modal-overlay" onClick={() => setShowKeyModal(false)}>
          <div className="ai-modal-box glass" onClick={e => e.stopPropagation()}>
            <div className="ai-modal-head">
              <div className="badge badge-cyan"><Key size={12} /> AI Engine Configuration</div>
              <h3>Assistant Settings</h3>
              <p>Use the built-in travel assistant or connect your own Google Gemini API key.</p>
            </div>

            <div className="ai-modal-body">
              <div className={`ai-provider-card ${!customKey ? 'active' : ''} glass`}>
                <div className="ap-title">
                  <ShieldCheck size={16} style={{ color: '#10B981' }} />
                  <strong>Built-in TravelBuddy Engine</strong>
                </div>
                <p>Default active engine. Requires no key or configuration.</p>
              </div>

              <div className="ai-key-input-group">
                <label>Google Gemini API Key</label>
                <input
                  type="password"
                  className="ai-key-input"
                  placeholder="Paste AI Studio API Key (AIzaSy...)"
                  value={customKey}
                  onChange={e => setCustomKey(e.target.value)}
                />
                <a
                  href="https://aistudio.google.com/app/apikey"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ai-key-link"
                >
                  <ExternalLink size={12} /> Get free Gemini API key from Google AI Studio
                </a>
              </div>
            </div>

            <div className="ai-modal-foot">
              {customKey && (
                <button
                  className="btn btn-ghost"
                  onClick={() => { setCustomKey(''); localStorage.removeItem('tb-gemini-key'); toast('Gemini key removed.'); }}
                >
                  <Trash2 size={13} /> Remove Key
                </button>
              )}
              <button className="btn btn-primary" onClick={saveGeminiKey}>
                <Check size={14} /> Save Preferences
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}
