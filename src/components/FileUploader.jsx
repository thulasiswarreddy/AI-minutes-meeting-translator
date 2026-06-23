import { useState, useRef, useCallback } from 'react'
import { SUPPORTED_EXTENSIONS } from '../utils/transcription'

export default function FileUploader({ onFileSelected }) {
  const [dragOver, setDragOver] = useState(false)
  const [file, setFile] = useState(null)
  const inputRef = useRef(null)

  const handleFile = useCallback((f) => {
    const ext = '.' + f.name.split('.').pop().toLowerCase()
    if (!SUPPORTED_EXTENSIONS.includes(ext)) {
      alert(`Unsupported format. Supported: ${SUPPORTED_EXTENSIONS.join(', ')}`)
      return
    }
    setFile(f)
    onFileSelected(f)
  }, [onFileSelected])

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setDragOver(false)
    const f = e.dataTransfer.files[0]
    if (f) handleFile(f)
  }, [handleFile])

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => setDragOver(false)

  const handleChange = (e) => {
    const f = e.target.files[0]
    if (f) handleFile(f)
  }

  const handleClick = () => inputRef.current?.click()

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  return (
    <section className="input-section">
      <div
        className={`dropzone ${dragOver ? 'drag-over' : ''} ${file ? 'has-file' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
      >
        <input
          ref={inputRef}
          type="file"
          accept={SUPPORTED_EXTENSIONS.join(',')}
          onChange={handleChange}
          hidden
        />

        {!file ? (
          <div className="dropzone-content">
            <div className="dropzone-icon">
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
            </div>
            <p className="dropzone-title">Drop audio or video here</p>
            <p className="dropzone-hint">or click to browse &mdash; MP3, WAV, M4A, MP4, WebM, OGG</p>
          </div>
        ) : (
          <div className="file-preview">
            <div className="file-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 18V5l12-2v13" />
                <circle cx="6" cy="18" r="3" />
                <circle cx="18" cy="16" r="3" />
              </svg>
            </div>
            <div className="file-info">
              <span className="file-name">{file.name}</span>
              <span className="file-size">{formatSize(file.size)}</span>
            </div>
            <span className="file-badge">Ready</span>
          </div>
        )}
      </div>
    </section>
  )
}
