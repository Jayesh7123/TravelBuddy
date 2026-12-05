import { useState, useEffect, useRef } from 'react'
import { Mic, MicOff, Loader2 } from 'lucide-react'
import toast from 'react-hot-toast'
import './VoiceInputButton.css'

export default function VoiceInputButton({ onTranscript, placeholder = 'Speak your travel request...' }) {
  const [isListening, setIsListening] = useState(false)
  const [supported, setSupported] = useState(true)
  const recognitionRef = useRef(null)

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) {
      setSupported(false)
      return
    }

    const recognition = new SpeechRecognition()
    recognition.continuous = false
    recognition.interimResults = false
    recognition.lang = 'en-US'

    recognition.onstart = () => {
      setIsListening(true)
    }

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript
      if (transcript && onTranscript) {
        onTranscript(transcript)
        toast.success(`Voice captured: "${transcript}"`, { icon: '🎙️', duration: 3000 })
      }
      setIsListening(false)
    }

    recognition.onerror = (event) => {
      setIsListening(false)
      if (event.error === 'not-allowed') {
        toast.error('Microphone permission was denied. Please allow microphone in browser.')
      } else if (event.error !== 'no-speech') {
        toast.error(`Voice error: ${event.error}`)
      }
    }

    recognition.onend = () => {
      setIsListening(false)
    }

    recognitionRef.current = recognition

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort()
      }
    }
  }, [onTranscript])

  const toggleListening = (e) => {
    e.preventDefault()
    e.stopPropagation()

    if (!supported) {
      toast.error('Voice input is not supported on this browser. Works best on Chrome/Edge/Safari.')
      return
    }

    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
    } else {
      try {
        recognitionRef.current?.start()
        toast('Listening... Speak now!', { icon: '🎙️', duration: 2500 })
      } catch (err) {
        recognitionRef.current?.stop()
        setIsListening(false)
      }
    }
  }

  return (
    <button
      type="button"
      className={`voice-btn ${isListening ? 'listening' : ''}`}
      onClick={toggleListening}
      title={isListening ? 'Listening... click to stop' : 'Voice Input (Click and speak)'}
    >
      {isListening ? (
        <span className="voice-active-indicator">
          <span className="voice-pulse-ring" />
          <Mic size={16} className="voice-mic-active" />
        </span>
      ) : (
        <Mic size={16} />
      )}
    </button>
  )
}
