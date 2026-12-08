
import React, { useEffect, useState } from 'react'
import {
  loginUser,
  getCurrentUser,
  submitReport as submitReportToAPI,
  getAdminReports,
  updateReportStatus
} from './api'

import LocationPicker from './components/LocationPicker'
import AdminDashboard from './components/AdminDashboard'

export default function App() {
  const [page, setPage] = useState('home')  
  const [file, setFile] = useState(null)
  const [preview, setPreview] = useState('')
  const [location, setLocation] = useState('')
  const [details, setDetails] = useState('')
  const [coordinates, setCoordinates] = useState(null)
  const [reports, setReports] = useState([])
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [currentUser, setCurrentUser] = useState(null)
  const [aiResult, setAiResult] = useState(null)

  // Check existing admin login
  useEffect(() => {
    async function checkLogin() {
      const token = localStorage.getItem('roadwatch_token')

      if (!token) return

      try {
        const user = await getCurrentUser()

        if (user.role !== 'admin') {
          localStorage.removeItem('roadwatch_token')
          return
        }

        setCurrentUser(user)
        setPage('admin')
        await loadAdminReports()

      } catch (error) {
        localStorage.removeItem('roadwatch_token')
        setCurrentUser(null)
      }
    }

    checkLogin()
  }, [])

  // Load reports for admin only
  async function loadAdminReports() {
    try {
      const data = await getAdminReports()
      setReports(data)
    } catch (error) {
      setMessage(error.message || 'Could not load reports.')
    }
  }

  // Logout admin
  function logout() {
    localStorage.removeItem('roadwatch_token')
    setCurrentUser(null)
    setReports([])
    setPage('home')
    setEmail('')
    setPassword('')
    setMessage('Admin logged out successfully.')
  }

  // Select pothole image
  function chooseFile(e) {
    const selected = e.target.files?.[0]

    if (!selected) return

    if (!['image/jpeg', 'image/png'].includes(selected.type)) {
      setMessage('Please select a JPG or PNG image.')
      e.target.value = ''
      return
    }

    setFile(selected)
    setPreview(URL.createObjectURL(selected))
    setMessage('')
  }

  // Public users can submit without login
  async function submitReport(e) {
    e.preventDefault()

    if (!file || !coordinates) {
      setMessage('Please upload a photo and select the location on the map.')
      return
    }

    setMessage('Submitting your report...')

    try {
      const description = [
        location.trim(),
        details.trim()
      ].filter(Boolean).join(' - ') || 'Road damage reported'

      await submitReportToAPI({
        description,
        latitude: coordinates[0],
        longitude: coordinates[1],
        image: file
      })
      setAiResult(response.ai_result)

      setMessage('Report submitted successfully! Thank you.')

      setFile(null)
      setPreview('')
      setLocation('')
      setCoordinates(null)
      setDetails('')
      e.target.reset()

      // Refresh reports if an admin is currently logged in
      if (currentUser?.role === 'admin') {
        await loadAdminReports()
      }

    } catch (error) {
      setMessage(error.message || 'Failed to submit report.')
    }
  }

  // Admin login only
  async function signIn(e) {
    e.preventDefault()
    setMessage('Checking admin credentials...')

    try {
      await loginUser(email, password)

      const user = await getCurrentUser()

      // Reject normal users
      if (user.role !== 'admin') {
        localStorage.removeItem('roadwatch_token')
        setCurrentUser(null)
        setMessage('Access denied. Only administrators can sign in here.')
        return
      }

      setCurrentUser(user)
      setPassword('')
      setPage('admin')
      setMessage('Admin login successful!')

      await loadAdminReports()

    } catch (error) {
      localStorage.removeItem('roadwatch_token')
      setCurrentUser(null)
      setMessage(error.message || 'Invalid admin email or password.')
    }
  }

  return (
    <div className="app-shell">

      <aside className="sidebar">

        <div className="brand">
          <div className="brand-mark">R</div>
          <div>
            <strong>RoadWatch</strong>
            <small>COMMUNITY ROAD SAFETY</small>
          </div>
        </div>

        <div className="nav-label">WORKSPACE</div>
        <button
  className={page === 'home' ? 'nav active' : 'nav'}
  onClick={() => {
    setPage('home')
    setMessage('')
  }}
>
  <span>⌂</span>
  <span>Home</span>
</button>

        <button
          className={page === 'report' ? 'nav active' : 'nav'}
          onClick={() => {
            setPage('report')
            setMessage('')
          }}
        >
          ＋ <span>Report a pothole</span>
        </button>

        {currentUser?.role === 'admin' ? (
          <>
            <button
              className={page === 'admin' ? 'nav active' : 'nav'}
              onClick={() => {
                setPage('admin')
                loadAdminReports()
              }}
            >
              ⚙ <span>Admin Dashboard</span>
            </button>

            <button className="nav" onClick={logout}>
              ↪ <span>Logout</span>
            </button>
          </>
        ) : (
          <button
            className={page === 'account' ? 'nav active' : 'nav'}
            onClick={() => {
              setPage('account')
              setMessage('')
            }}
          >
            ◎ <span>Admin Sign In</span>
          </button>
        )}

        <div className="sidebar-bottom">
          <span className="online-dot"></span>
          Community reporting
          <small>RoadWatch 2.0</small>
        </div>

      </aside>

      <main className="main">

        <header className="topbar">
          <div>
            <span className="eyebrow">ROAD SAFETY PLATFORM</span>
            <h1>
              {page === 'home'
  ? 'Welcome to RoadWatch'
  : page === 'report'
    ? 'Report a road issue'
    : page === 'admin'
      ? 'Admin Dashboard'
      : 'Admin Sign In'}
              
            </h1>
          </div>

          <div className="profile">
            <div className="avatar">RW</div>
            <div>
              <b>{currentUser ? currentUser.name : 'Guest user'}</b>
              <small>
                {currentUser ? 'Administrator' : 'Public access'}
              </small>
            </div>
          </div>
        </header>

        {/* PUBLIC REPORT PAGE */}
        {/* LANDING PAGE */}
{page === 'home' && (
  <section className="landing-page">

    <div className="landing-hero">
      <div className="hero-content">
        <span className="eyebrow">SMARTER ROADS. SAFER COMMUNITIES.</span>

        <h2>
          Every road deserves
          <span> attention.</span>
        </h2>

        <p>
          Help identify potholes and damaged roads in your community.
          Upload a photo, mark the location and let RoadWatch do the rest.
        </p>

        <button
          className="primary-btn hero-btn"
          onClick={() => {
            setPage('report')
            setMessage('')
          }}
        >
          Report a road issue <span>→</span>
        </button>

        <small className="hero-note">
          No registration required · Free community reporting
        </small>
      </div>

      <div className="hero-visual">
        <div className="visual-card">
          <span className="visual-label">ROADWATCH INTELLIGENCE</span>
          <div className="visual-symbol">⌖</div>
          <h3>Better roads start with awareness.</h3>
          <p>Report. Detect. Improve.</p>
          <div className="visual-line"></div>
          <span className="visual-status">COMMUNITY POWERED</span>
        </div>
      </div>
    </div>

    <div className="landing-features">
      <div>
        <span>01</span>
        <h3>Report</h3>
        <p>Upload a photograph of a pothole or damaged road.</p>
      </div>

      <div>
        <span>02</span>
        <h3>Locate</h3>
        <p>Pinpoint the exact location using our interactive map.</p>
      </div>

      <div>
        <span>03</span>
        <h3>Improve</h3>
        <p>Help authorities identify and address road issues.</p>
      </div>
    </div>

  </section>
)}
        {page === 'report' && (
          <section className="content-grid">

            <div className="panel report-panel">

              <div className="section-heading">
                <div>
                  <span className="eyebrow">PUBLIC REPORTING</span>
                  <h2>Help make roads safer</h2>
                  <p>
                    Anyone can report a pothole. No registration or login required.
                  </p>
                </div>

                <span className="step-pill">01 / REPORT</span>
              </div>

              <form onSubmit={submitReport}>

                <label className="field-label">
                  Pothole photo <span>Required</span>
                </label>

                <label className="upload-box">

                  {preview ? (
                    <img
                      className="preview"
                      src={preview}
                      alt="Selected pothole"
                    />
                  ) : (
                    <div className="upload-inner">
                      <div className="upload-icon">↑</div>
                      <b>Choose a photo to upload</b>
                      <small>JPG or PNG</small>
                      <span className="browse">Browse files</span>
                    </div>
                  )}

                  <input
                    type="file"
                    accept="image/png,image/jpeg"
                    onChange={chooseFile}
                  />

                </label>

                {file && (
                  <div className="file-row">
                    ✓ {file.name}
                    <button
                      type="button"
                      onClick={() => {
                        setFile(null)
                        setPreview('')
                      }}
                    >
                      Remove
                    </button>
                  </div>
                )}

                <label className="field-label" htmlFor="location">
                  Location
                </label>

                <div className="input-wrap">
                  <span>⌖</span>
                  <input
                    id="location"
                    value={location}
                    onChange={e => setLocation(e.target.value)}
                    placeholder="Enter road, area or landmark"
                  />
                </div>

                <LocationPicker
                  coordinates={coordinates}
                  onLocationChange={setCoordinates}
                />

                <label className="field-label" htmlFor="details">
                  Additional details <small>Optional</small>
                </label>

                <textarea
                  id="details"
                  rows="3"
                  value={details}
                  onChange={e => setDetails(e.target.value)}
                  placeholder="Describe the pothole or nearby landmark..."
                />

                {message && (
  <div className="notice">{message}</div>
)}

{aiResult && (
  <div className="ai-result-card">
    <div className="ai-result-header">
      <span className="ai-result-icon">✦</span>
      <div>
        <span className="eyebrow">ROADWATCH AI ANALYSIS</span>
        <h3>
          {aiResult.detected ? 'Pothole detected' : 'No pothole detected'}
        </h3>
      </div>
      <span className="ai-status">
        {aiResult.detected ? 'Detected' : 'Clear'}
      </span>
    </div>

    <div className="ai-confidence">
      <div>
        <small>Detection confidence</small>
        <h2>
          {typeof aiResult.confidence === 'number'
            ? `${(aiResult.confidence * 100).toFixed(2)}%`
            : 'N/A'}
        </h2>
      </div>

      <div className="ai-count">
        <strong>{aiResult.count ?? 0}</strong>
        <small>Objects detected</small>
      </div>
    </div>

    {aiResult.detections?.length > 0 && (
      <div className="ai-detections">
        {aiResult.detections.map((item, index) => (
          <div key={index} className="ai-detection-row">
            <span>{item.class}</span>
            <strong>
              {typeof item.confidence === 'number'
                ? `${(item.confidence * 100).toFixed(2)}%`
                : 'N/A'}
            </strong>
          </div>
        ))}
      </div>
    )}
  </div>
)}
                <button className="primary-btn" type="submit">
                  Submit road report <span>→</span>
                </button>

              </form>
            </div>

            <aside className="side-column">

              <div className="info-card dark-card">
                <div className="mini-icon">✦</div>
                <span className="eyebrow">AI-ASSISTED REVIEW</span>
                <h3>Smarter road reporting</h3>
                <p>
                  AI will help analyse uploaded images and identify road damage.
                </p>
                <div className="tag">AI integration</div>
              </div>

              <div className="info-card">
                <span className="eyebrow">HOW IT WORKS</span>

                <div className="how-step">
                  <b>1</b>
                  <div>
                    <strong>Upload a photo</strong>
                    <small>Share a clear image of the road issue.</small>
                  </div>
                </div>

                <div className="how-step">
                  <b>2</b>
                  <div>
                    <strong>Add the location</strong>
                    <small>Help the response team find the spot.</small>
                  </div>
                </div>

                <div className="how-step">
                  <b>3</b>
                  <div>
                    <strong>Submit your report</strong>
                    <small>The admin team will review it.</small>
                  </div>
                </div>

              </div>
            </aside>

          </section>
        )}

        {/* ADMIN DASHBOARD */}
        {page === 'admin' && currentUser?.role === 'admin' && (
          <AdminDashboard
            reports={reports}
            onStatusChange={async (id, status) => {
              try {
                await updateReportStatus(id, status)
                await loadAdminReports()
                setMessage('Report status updated successfully!')
              } catch (error) {
                setMessage(error.message || 'Failed to update report status.')
              }
            }}
          />
        )}

        {/* ADMIN SIGN IN */}
        {page === 'account' && !currentUser && (
          <section className="account-wrap">

            <div className="panel account-panel">

              <div className="brand large">
                <div className="brand-mark">R</div>
                <div>
                  <strong>RoadWatch</strong>
                  <small>COMMUNITY ROAD SAFETY</small>
                </div>
              </div>

              <h2>Admin Sign In</h2>
              <p>Authorized administrators only.</p>

              <form onSubmit={signIn}>

                <label className="field-label" htmlFor="email">
                  Admin email address
                </label>

                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Enter admin email"
                />

                <label className="field-label" htmlFor="password">
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                />

                {message && (
                  <div className="notice">{message}</div>
                )}

                <button className="primary-btn" type="submit">
                  Admin Sign In <span>→</span>
                </button>

              </form>

            </div>
          </section>
        )}

        <footer>
          RoadWatch 2.0
          <span>Building safer roads, together.</span>
        </footer>

      </main>
    </div>
  )
}
