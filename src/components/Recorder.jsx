import { useState, useRef, useEffect, useCallback } from 'react'
import { supportsSpeechRecognition, startLiveTranscription, stopLiveTranscription } from '../utils/transcription'

export default function Recorder({ onTranscriptionUpdate }) {
  const [recording, setRecording] = useState(false)
  const [error, setError] = useState(null)
  const [elapsed, setElapsed] = useState(0)
  const [tick, setTick] = useState(0)
  const supported = supportsSpeechRecognition()
  const animRef = useRef(null)
  const timerRef = useRef(null)
  const mediaRecRef = useRef(null)
  const streamRef = useRef(null)
  const recognitionRef = useRef(null)
  const onUpdateRef = useRef(null)

  useEffect(() => {
    onUpdateRef.current = onTranscriptionUpdate
  })

  const cleanup = useCallback(() => {
    if (recognitionRef.current) {
      stopLiveTranscription()
      recognitionRef.current = null
    }
    if (mediaRecRef.current && mediaRecRef.current.state !== 'inactive') {
      mediaRecRef.current.stop()
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (animRef.current) cancelAnimationFrame(animRef.current)
    if (timerRef.current) clearInterval(timerRef.current)
  }, [])

  useEffect(() => {
    return cleanup
  }, [cleanup])

  const startRecording = useCallback(async () => {
    setError(null)

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      streamRef.current = stream

      const mediaRec = new MediaRecorder(stream, { mimeType: 'audio/webm' })
      mediaRecRef.current = mediaRec

      mediaRec.start(1000)

      const recog = startLiveTranscription(
        ({ final }) => {
          if (onUpdateRef.current) onUpdateRef.current(final)
        },
        (err) => {
          if (err !== 'no-speech') setError(err)
        }
      )
      recognitionRef.current = recog

      const animate = () => {
        setTick((t) => t + 1)
        animRef.current = requestAnimationFrame(animate)
      }
      animRef.current = requestAnimationFrame(animate)

      let sec = 0
      timerRef.current = setInterval(() => {
        sec++
        setElapsed(sec)
      }, 1000)

      setRecording(true)
    } catch (e) {
      if (e.name === 'NotAllowedError') {
        setError('Microphone access denied. Please allow microphone permissions.')
      } else {
        setError(e.message)
      }
    }
  }, [])

  const stopRecording = useCallback(() => {
    cleanup()
    setRecording(false)
    setElapsed(0)
  }, [cleanup])

  const toggleRecording = () => {
    if (recording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  const formatTime = (s) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
  }

  const bars = 24
  const seed = tick * 7
  const barHeights = Array.from({ length: bars }, (_, i) => {
    if (!recording) return 0
    const phase = (tick + i * 0.8) * 0.1
    const noise = Math.sin(seed + i * 1.3) * 0.5 + 0.5
    const base = 0.15 + Math.sin(phase) * 0.15 + noise * 0.3
    return Math.max(0.05, Math.min(1, base))
  })

  if (!supported) {
    return (
      <section className="input-section">
        <div className="recorder-card unsupported">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
            <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
            <line x1="12" y1="19" x2="12" y2="23" />
            <line x1="8" y1="23" x2="16" y2="23" />
          </svg>
          <p>Speech recognition is not supported in this browser. Try Chrome or Edge.</p>
        </div>
      </section>
    )
  }

  return (
    <section className="input-section">
      <div className={`recorder-card ${recording ? 'recording' : ''}`}>
        <div className="recorder-controls">
          <button
            className={`record-btn ${recording ? 'recording' : ''}`}
            onClick={toggleRecording}
          >
            <div className="record-icon" />
          </button>
          <div className="recorder-info">
            <p className="recorder-label">
              {recording ? 'Recording...' : 'Record from microphone'}
            </p>
            <p className="recorder-timer">{formatTime(elapsed)}</p>
          </div>
        </div>

        <div className="waveform">
          {barHeights.map((h, i) => (
            <div
              key={i}
              className="waveform-bar"
              style={{ height: `${h * 100}%` }}
            />
          ))}
        </div>
      </div>

      {error && (
        <div className="error-banner" style={{ marginTop: 12 }}>
          {error}
        </div>
      )}
    </section>
  )
}
