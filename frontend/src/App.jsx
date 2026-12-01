import { useRef, useState } from 'react'
import './App.css'

const API_UPLOAD_URL = 'http://127.0.0.1:8000/upload'
const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024

const DEMO_PILOT_REGIONS = [
  { id: 'demo-zone-a', label: 'Riverbank Ward', detail: 'Demo Zone A' },
  { id: 'demo-zone-b', label: 'Lowland District', detail: 'Demo Zone B' },
  { id: 'demo-zone-c', label: 'Coastal Basin', detail: 'Demo Zone C' },
]

const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'video/mp4',
  'video/quicktime',
])

const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.mp4', '.mov']

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

function validateFile(file) {
  if (!file) {
    return 'Choose an image or video file before uploading.'
  }

  const lowerName = file.name.toLowerCase()
  const hasAllowedExtension = ALLOWED_EXTENSIONS.some((extension) =>
    lowerName.endsWith(extension),
  )
  const hasAllowedMimeType = file.type
    ? ALLOWED_MIME_TYPES.has(file.type)
    : hasAllowedExtension

  if (!hasAllowedExtension || !hasAllowedMimeType) {
    return 'This file type is not supported. Choose a JPG, PNG, WEBP, MP4, or MOV file.'
  }

  if (file.size === 0) {
    return 'This file is empty. Choose a valid image or video.'
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `This file is ${formatFileSize(file.size)}. The maximum size is 25 MB.`
  }

  return null
}

function App() {
  const fileInputRef = useRef(null)
  const [selectedRegion, setSelectedRegion] = useState('')
  const [selectedFile, setSelectedFile] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [errorMessage, setErrorMessage] = useState('')
  const [errorField, setErrorField] = useState('')
  const [uploadResult, setUploadResult] = useState(null)

  const selectedRegionInfo = DEMO_PILOT_REGIONS.find(
    (region) => region.id === selectedRegion,
  )

  function clearError() {
    setErrorMessage('')
    setErrorField('')
  }

  function handleRegionChange(event) {
    setSelectedRegion(event.target.value)
    clearError()
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0] ?? null
    setUploadResult(null)
    clearError()

    if (!file) {
      setSelectedFile(null)
      return
    }

    const validationError = validateFile(file)
    if (validationError) {
      setSelectedFile(null)
      setErrorMessage(validationError)
      setErrorField('file')
      event.target.value = ''
      return
    }

    setSelectedFile(file)
  }

  function handleClearFile() {
    setSelectedFile(null)
    setUploadResult(null)
    clearError()
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setUploadResult(null)
    clearError()

    if (!selectedRegion) {
      setErrorMessage('Select a demo region to continue.')
      setErrorField('region')
      return
    }

    const validationError = validateFile(selectedFile)
    if (validationError) {
      setErrorMessage(validationError)
      setErrorField('file')
      return
    }

    const formData = new FormData()
    formData.append('file', selectedFile)

    setIsUploading(true)
    setUploadProgress(0)
    try {
      const payload = await new Promise((resolve, reject) => {
        const request = new XMLHttpRequest()
        request.open('POST', API_UPLOAD_URL)
        request.upload.addEventListener('progress', (progressEvent) => {
          if (progressEvent.lengthComputable) {
            setUploadProgress(
              Math.min(99, Math.round((progressEvent.loaded / progressEvent.total) * 100)),
            )
          }
        })
        request.addEventListener('load', () => {
          let responseBody
          try {
            responseBody = JSON.parse(request.responseText)
          } catch {
            reject(new Error('The server returned an unreadable response.'))
            return
          }

          if (request.status < 200 || request.status >= 300) {
            reject(
              new Error(
                typeof responseBody?.detail === 'string'
                  ? responseBody.detail
                  : `Upload failed with status ${request.status}.`,
              ),
            )
            return
          }

          resolve(responseBody)
        })
        request.addEventListener('error', () => {
          reject(
            new TypeError(
              'Could not reach the backend at http://127.0.0.1:8000. Check that the FastAPI server is running.',
            ),
          )
        })
        request.addEventListener('abort', () => {
          reject(new Error('The upload was interrupted. Please try again.'))
        })
        request.send(formData)
      })

      setUploadProgress(100)
      setUploadResult({
        regionLabel: `${selectedRegionInfo.detail} — ${selectedRegionInfo.label}`,
        originalFilename: selectedFile.name,
        apiResponse: payload,
      })
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'An unexpected error occurred while uploading the file.',
      )
      setErrorField('form')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="/" aria-label="ResQAI home">
          <span className="brand-mark" aria-hidden="true">R</span>
          <span>ResQAI</span>
        </a>
        <span className="prototype-badge">
          <span className="badge-dot" aria-hidden="true" />
          Prototype · Upload stage
        </span>
      </header>

      <main className="page">
        <div className="page-heading">
          <div className="eyebrow">FLOOD RESPONSE WORKSPACE</div>
          <h1>New flood assessment</h1>
          <p>
            Choose a demo region and share flood imagery to begin. Your file will
            be securely sent to the ResQAI backend.
          </p>
        </div>

        <nav className="workflow" aria-label="Assessment steps">
          <div className="workflow-step is-active">
            <span className="step-number">01</span>
            <span>Upload evidence</span>
          </div>
          <span className="workflow-divider" aria-hidden="true" />
          <div className="workflow-step is-upcoming">
            <span className="step-number">02</span>
            <span>AI analysis <small>Coming later</small></span>
          </div>
        </nav>

        <section className="assessment-card" aria-labelledby="form-title">
          <div className="card-heading">
            <div>
              <span className="section-kicker">STEP 1 OF 2</span>
              <h2 id="form-title">Assessment details</h2>
              <p>All fields are required to submit your upload.</p>
            </div>
            <span className="demo-label">DEMO DATA</span>
          </div>

          <form onSubmit={handleSubmit} noValidate>
            <div className="field">
              <label htmlFor="pilot-region">
                Region <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <select
                id="pilot-region"
                name="pilotRegion"
                value={selectedRegion}
                onChange={handleRegionChange}
                disabled={isUploading}
                required
                aria-describedby="region-help"
                aria-invalid={errorField === 'region'}
              >
                <option value="">Select a demo region</option>
                {DEMO_PILOT_REGIONS.map((region) => (
                  <option key={region.id} value={region.id}>
                    {region.detail} — {region.label}
                  </option>
                ))}
              </select>
              <p id="region-help" className="field-help">
                These sample regions are placeholders and do not represent live coverage.
              </p>
            </div>

            <div className="field">
              <label htmlFor="media-file">
                Flood image or video <span className="required-mark" aria-hidden="true">*</span>
              </label>
              <div className="upload-area">
                <div className="upload-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none">
                    <path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M5 15v4h14v-4" />
                  </svg>
                </div>
                <div className="upload-copy">
                  <strong>Choose a file from your device</strong>
                  <span>Images or video · Up to 25 MB</span>
                </div>
                <input
                  ref={fileInputRef}
                  id="media-file"
                  name="file"
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.mp4,.mov,image/jpeg,image/png,image/webp,video/mp4,video/quicktime"
                  onChange={handleFileChange}
                  disabled={isUploading}
                  required
                  aria-describedby="file-help"
                  aria-invalid={errorField === 'file'}
                />
              </div>
              <p id="file-help" className="field-help">
                Supported: JPG, PNG, WEBP, MP4, MOV. Maximum file size: 25 MB.
              </p>

              {selectedFile && (
                <div className="file-summary">
                  <span className="file-type-mark" aria-hidden="true">
                    {selectedFile.type.startsWith('video/') ? 'VID' : 'IMG'}
                  </span>
                  <div className="file-meta">
                    <strong className="file-name">{selectedFile.name}</strong>
                    <span>{formatFileSize(selectedFile.size)}</span>
                  </div>
                  <button
                    type="button"
                    className="remove-button"
                    onClick={handleClearFile}
                    disabled={isUploading}
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>

            {isUploading && (
              <div className="progress-panel" role="status" aria-live="polite">
                <div className="progress-heading">
                  <span>Uploading your file…</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div
                  className="progress-track"
                  role="progressbar"
                  aria-label="File upload progress"
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-valuenow={uploadProgress}
                >
                  <span style={{ width: `${uploadProgress}%` }} />
                </div>
                <p>Please keep this page open while the upload completes.</p>
              </div>
            )}

            <div className="form-footer">
              <p><span aria-hidden="true">*</span> Required</p>
              <button
                type="submit"
                className="primary-button"
                disabled={isUploading}
                aria-busy={isUploading}
              >
                {isUploading ? 'Uploading…' : 'Upload evidence'}
                {!isUploading && <span aria-hidden="true">→</span>}
              </button>
            </div>
          </form>

          {errorMessage && (
            <div className="alert alert-error" role="alert">
              <span className="alert-icon" aria-hidden="true">!</span>
              <div>
                <strong>{errorField === 'form' ? 'Upload failed' : 'Check your details'}</strong>
                <p>{errorMessage}</p>
              </div>
            </div>
          )}

          {uploadResult && (
            <section className="result-panel" aria-labelledby="result-title" role="status">
              <div className="result-heading">
                <span className="success-check" aria-hidden="true">✓</span>
                <div>
                  <h3 id="result-title">Upload received</h3>
                  <p>Your file was received by the backend successfully.</p>
                </div>
              </div>
              <div className="analysis-notice">
                <strong>AI analysis is the next stage — it is not available yet.</strong>
                <span>No flood detections or assessment results have been generated.</span>
              </div>
              <h4>Backend response</h4>
              <dl className="response-list">
                <dt>Demo region</dt>
                <dd>{uploadResult.regionLabel}</dd>
                <dt>Selected file</dt>
                <dd>{uploadResult.originalFilename}</dd>
              </dl>
              <pre className="response-json">
                {JSON.stringify(uploadResult.apiResponse, null, 2)}
              </pre>
            </section>
          )}
        </section>

        <p className="privacy-note">
          <span aria-hidden="true">i</span>
          Demo regions are illustrative only. Uploads are stored by the local prototype backend.
        </p>
      </main>
    </div>
  )
}

export default App
