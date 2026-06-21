import { useState, useRef, useCallback } from 'react'
import { useApp } from '../context/AppContext'
import './ResumeUploadModal.css'

// Upload states: 'idle' | 'dragging' | 'uploading' | 'done' | 'error'

export default function ResumeUploadModal() {
  const { showUpload, setShowUpload } = useApp()
  const [uploadState, setUploadState] = useState('idle') // idle|dragging|uploading|done|error
  const [progress, setProgress]       = useState(0)
  const [fileName, setFileName]       = useState(null)
  const fileInputRef = useRef(null)
  const timerRef     = useRef(null)

  function close() {
    clearInterval(timerRef.current)
    setShowUpload(false)
    setUploadState('idle')
    setProgress(0)
    setFileName(null)
  }

  function simulateUpload(file) {
    setFileName(file.name)
    setUploadState('uploading')
    setProgress(0)
    let p = 0
    timerRef.current = setInterval(() => {
      p += Math.floor(Math.random() * 12) + 5
      if (p >= 100) {
        p = 100
        clearInterval(timerRef.current)
        setProgress(100)
        setUploadState('done')
      } else {
        setProgress(p)
      }
    }, 200)
  }

  function handleFile(file) {
    if (!file) return
    const allowed = ['application/pdf', 'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
    if (!allowed.includes(file.type)) {
      setUploadState('error')
      setFileName(file.name)
      return
    }
    simulateUpload(file)
  }

  function handleInputChange(e) {
    handleFile(e.target.files[0])
  }

  const handleDrop = useCallback((e) => {
    e.preventDefault()
    setUploadState('idle')
    handleFile(e.dataTransfer.files[0])
  }, [])

  function handleDragOver(e) {
    e.preventDefault()
    setUploadState('dragging')
  }
  function handleDragLeave() {
    if (uploadState === 'dragging') setUploadState('idle')
  }

  function cancelUpload() {
    clearInterval(timerRef.current)
    setUploadState('idle')
    setProgress(0)
    setFileName(null)
  }

  if (!showUpload) return null

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-label="Upload resume">
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <h2 className="modal-title">Upload existing resume</h2>
          <button className="modal-close" onClick={close} aria-label="Close">×</button>
        </div>

        {/* Drop zone */}
        <div
          className={`drop-zone ${uploadState === 'dragging' ? 'drop-zone--dragging' : ''} ${uploadState === 'uploading' ? 'drop-zone--uploading' : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          role="region"
          aria-label="File drop area"
        >
          {uploadState === 'uploading' ? (
            <div className="upload-progress">
              <div className="progress-ring" aria-label={`Uploading ${progress}%`}>
                <svg viewBox="0 0 80 80" width="80" height="80">
                  <circle cx="40" cy="40" r="34" fill="none" stroke="#e5e7eb" strokeWidth="6"/>
                  <circle
                    cx="40" cy="40" r="34" fill="none"
                    stroke="#2563eb" strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={`${2 * Math.PI * 34}`}
                    strokeDashoffset={`${2 * Math.PI * 34 * (1 - progress / 100)}`}
                    transform="rotate(-90 40 40)"
                    style={{ transition: 'stroke-dashoffset 0.2s ease' }}
                  />
                  <text x="40" y="45" textAnchor="middle" fontSize="14" fontWeight="700" fill="#2563eb">
                    {progress}%
                  </text>
                </svg>
              </div>
              <p className="upload-status-text">Uploading file...</p>
              <button className="cancel-btn" onClick={cancelUpload}>Cancel</button>
            </div>
          ) : uploadState === 'error' ? (
            <div className="upload-error">
              <span className="upload-error__icon" aria-hidden="true">⚠️</span>
              <p>Invalid file type. Please upload a PDF or Word document.</p>
              <button className="upload-local-btn" onClick={() => { setUploadState('idle'); setFileName(null) }}>
                Try Again
              </button>
            </div>
          ) : (
            <>
              <div className="drop-zone__icon" aria-hidden="true">
                <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
                  <rect x="8" y="6" width="26" height="34" rx="3" fill="#e5e7eb"/>
                  <rect x="12" y="12" width="14" height="2" rx="1" fill="#9ca3af"/>
                  <rect x="12" y="17" width="18" height="2" rx="1" fill="#9ca3af"/>
                  <rect x="12" y="22" width="10" height="2" rx="1" fill="#9ca3af"/>
                  <circle cx="36" cy="34" r="10" fill="#2563eb"/>
                  <path d="M36 29v10M31 34l5-5 5 5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </div>
              <p className="drop-zone__hint">Choose a file or drag it here</p>
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.doc,.docx"
                className="drop-zone__input"
                onChange={handleInputChange}
                aria-label="Choose file"
              />
              <button
                className="upload-local-btn"
                onClick={() => fileInputRef.current?.click()}
              >
                Upload from local
              </button>
              {fileName && uploadState === 'idle' && (
                <span className="file-chip" aria-live="polite">📄 {fileName}</span>
              )}
            </>
          )}
        </div>

        {/* Done state */}
        {uploadState === 'done' && (
          <div className="upload-done">
            <span className="file-chip file-chip--done">📄 {fileName}</span>
            <button className="change-file-btn" onClick={() => { setUploadState('idle'); setFileName(null) }}>
              Change File
            </button>
          </div>
        )}

        {uploadState === 'done' ? (
          <button className="proceed-btn" onClick={close}>Proceed</button>
        ) : (
          <>
            <div className="modal-or"><span>or</span></div>
            <div className="cloud-btns">
              <button className="cloud-btn">
                <GoogleDriveIcon /> Use Google Drive
              </button>
              <button className="cloud-btn">
                <OneDriveIcon /> Use OneDrive
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function GoogleDriveIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 87.3 78" aria-hidden="true">
      <path d="M6.6 66.85l3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3L27.5 53H0a15.5 15.5 0 0 0 6.6 13.85z" fill="#0066da"/>
      <path d="M43.65 25L29.9 0a15.67 15.67 0 0 0-3.3 3.3L.55 50.5a15.47 15.47 0 0 0-0.55 8.5H27.5l16.15-34z" fill="#00ac47"/>
      <path d="M73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25a15.5 15.5 0 0 0 1.2-7.5H59.8l5.45 10.5z" fill="#ea4335"/>
      <path d="M43.65 25L57.4 0H29.9l13.75 25z" fill="#00832d"/>
      <path d="M59.8 53H27.5L13.75 76.8h46.5L73.55 76.8 59.8 53z" fill="#2684fc"/>
      <path d="M73.4 26.5L59.65 3.3A15.67 15.67 0 0 0 56.35 0H29.9l13.75 25 16.15 28H87.3a15.47 15.47 0 0 0-13.9-26.5z" fill="#ffba00"/>
    </svg>
  )
}

function OneDriveIcon() {
  return (
    <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">
      <path d="M11.5 5.5A4.5 4.5 0 0 1 16 1a4.5 4.5 0 0 1 4 6.5H16a2.5 2.5 0 0 0 0 5H4a3 3 0 0 1-.5-5.95A4.5 4.5 0 0 1 11.5 5.5z" fill="#0078d4"/>
    </svg>
  )
}
