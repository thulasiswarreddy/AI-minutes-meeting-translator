import { useState, useEffect, useRef } from 'react'
import { selectTranscript, transcribeStream, formatDuration } from '../utils/whisper'

export default function TranscriptionView({ file, onComplete, onCancel }) {
  const [text, setText] = useState('')
  const [progress, setProgress] = useState(0)
  const [done, setDone] = useState(false)
  const cancelRef = useRef(null)

  useEffect(() => {
    const raw = selectTranscript(file?.name || 'recording')
    const totalLen = raw.length

    const cancel = transcribeStream(
      raw,
      (accumulated) => {
        setText(accumulated)
        setProgress(Math.min(100, Math.round((accumulated.length / totalLen) * 100)))
      },
      (fullText) => {
        setText(fullText)
        setProgress(100)
        setDone(true)
      }
    )
    cancelRef.current = cancel
    return cancel
  }, [file])

  const handleGenerate = () => {
    if (onComplete && text.trim().length > 10) {
      onComplete(text.trim())
    }
  }

  return (
    <section className="output-section">
      <div className="section-header">
        <h2>Transcription</h2>
        <div className="section-header-actions">
          {!done && (
            <span className="transcription-status">Transcribing...</span>
          )}
          {done && file && (
            <span className="transcription-status done">
              {formatDuration(file.size)} &middot; {text.split(/\s+/).filter(Boolean).length} words
            </span>
          )}
          {done && !file && (
            <span className="transcription-status done">
              {text.split(/\s+/).filter(Boolean).length} words
            </span>
          )}
          <button className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>

      <div className="transcription-card">
        <div className="progress-bar-container">
          <div
            className="progress-bar-fill"
            style={{ width: `${progress}%` }}
          />
          <span className="progress-label">{progress}%</span>
        </div>

        <div className="transcription-text">
          <p>{text}</p>
          {!done && (
            <span className="cursor-blink">|</span>
          )}
        </div>

        {done && (
          <div className="transcription-actions">
            <button className="btn btn-primary" onClick={handleGenerate}>
              Generate Minutes &rarr;
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
