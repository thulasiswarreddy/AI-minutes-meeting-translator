import { useState, useCallback } from 'react'
import Header from './components/Header'
import FileUploader from './components/FileUploader'
import Recorder from './components/Recorder'
import TranscriptionView from './components/TranscriptionView'
import MeetingMinutes from './components/MeetingMinutes'
import ActionItems from './components/ActionItems'
import { generateMinutes } from './utils/aiEngine'
import './App.css'

function App() {
  const [file, setFile] = useState(null)
  const [mode, setMode] = useState(null)
  const [transcribing, setTranscribing] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState(null)
  const [liveText, setLiveText] = useState('')

  const handleFileSelected = useCallback((f) => {
    setFile(f)
    setMode('file')
    setTranscribing(true)
    setResult(null)
    setError(null)
  }, [])

  const handleTranscriptionComplete = useCallback(() => {
    setTranscribing(false)
  }, [])

  const handleTranscriptionCancel = useCallback(() => {
    setFile(null)
    setMode(null)
    setTranscribing(false)
  }, [])

  const handleGenerateMinutes = useCallback((text) => {
    try {
      const minutes = generateMinutes(text)
      if (!minutes) {
        setError('Could not parse transcript. Try a longer or more structured recording.')
        return
      }
      setResult(minutes)
      setError(null)
    } catch (e) {
      setError(e.message)
    }
  }, [])

  const handleRecordTranscription = useCallback((final) => {
    setLiveText((prev) => prev + final + ' ')
  }, [])

  const handleGenerateFromLive = useCallback(() => {
    if (liveText.trim().length > 10) {
      handleGenerateMinutes(liveText.trim())
    }
  }, [liveText, handleGenerateMinutes])

  const handleReset = useCallback(() => {
    setFile(null)
    setMode(null)
    setTranscribing(false)
    setResult(null)
    setError(null)
    setLiveText('')
  }, [])

  if (result) {
    return (
      <div className="app">
        <Header onReset={handleReset} />
        <main className="main-content">
          <div className="result-actions">
            <button className="btn btn-secondary" onClick={handleReset}>
              &larr; New Recording
            </button>
          </div>
          <MeetingMinutes data={result} />
          <ActionItems items={result.actionItems} />
        </main>
        <footer className="app-footer">
          <p>AI Meeting Minutes Generator &mdash; All processing happens locally in your browser</p>
        </footer>
      </div>
    )
  }

  return (
    <div className="app">
      <Header onReset={handleReset} />
      <main className="main-content">
        {!mode && (
          <>
            <p className="mode-description">
              Upload a meeting recording or record live audio to generate AI-powered meeting minutes and action items.
            </p>
            <div className="input-modes">
              <FileUploader onFileSelected={handleFileSelected} />
              <div className="mode-divider">
                <span>or</span>
              </div>
              <Recorder onTranscriptionUpdate={handleRecordTranscription} />
            </div>
            {liveText.trim().length > 10 && (
              <div className="live-transcription-actions">
                <div className="live-transcription-preview">
                  <p>{liveText.slice(-200)}</p>
                  <span className="word-count">{liveText.split(/\s+/).filter(Boolean).length} words captured</span>
                </div>
                <button className="btn btn-primary" onClick={handleGenerateFromLive}>
                  Generate Minutes &rarr;
                </button>
              </div>
            )}
          </>
        )}

        {mode === 'file' && transcribing && (
          <TranscriptionView
            file={file}
            onComplete={(text) => {
              handleTranscriptionComplete()
              handleGenerateMinutes(text)
            }}
            onCancel={handleTranscriptionCancel}
          />
        )}

        {error && <div className="error-banner">{error}</div>}
      </main>
      <footer className="app-footer">
        <p>AI Meeting Minutes Generator &mdash; All processing happens locally in your browser</p>
      </footer>
    </div>
  )
}

export default App
