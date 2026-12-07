import React, { useEffect, useMemo, useState } from 'react'
import {
  loginUser,
  getCurrentUser,
  submitReport as submitReportToAPI,
  getMyReports,
  getAdminReports,
  updateReportStatus
} from './api'
import LocationPicker from './components/LocationPicker'
import AdminDashboard from './components/AdminDashboard'

const initialReports = [
  { id: 'RW-1024', location: 'Sahyadri College Road', status: 'Under review', severity: 'High', date: 'Today' },
  { id: 'RW-1023', location: 'Bantwal Main Road', status: 'Resolved', severity: 'Medium', date: 'Yesterday' },
]

export default function App() {
  const [page, setPage] = useState('report')
  const [role, setRole] = useState('citizen')
  const [file, setFile] = useState(null)
  
  const [preview, setPreview] = useState('')
  const [location, setLocation] = useState('')
  const [details, setDetails] = useState('')
  const [coordinates, setCoordinates] = useState(null)
  const [reports, setReports] = useState(initialReports)
  const [message, setMessage] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [currentUser, setCurrentUser] = useState(null)
  useEffect(() => {
  async function checkLogin() {
    const token = localStorage.getItem('roadwatch_token')

    if (!token) return

    try {
      const user = await getCurrentUser()
      setCurrentUser(user)
      setRole(user.role === 'admin' ? 'admin' : 'citizen')
      if (user.role !== 'admin') {
  await loadMyReports()
} else {
  await loadAdminReports()
} 
    } catch (error) {
      localStorage.removeItem('roadwatch_token')
      setCurrentUser(null)
      setRole('citizen')
    }
  }

  checkLogin()
}, [])
async function loadMyReports() {
  try {
    const data = await getMyReports()
    setReports(data)
  } catch (error) {
    setMessage(error.message || 'Could not load your reports.')
  }
}
async function loadAdminReports() {
  try {
    const data = await getAdminReports()
    setReports(data)
  } catch (error) {
    setMessage(error.message || 'Could not load admin reports.')
  }
}
  function logout() {
  localStorage.removeItem('roadwatch_token')
  setCurrentUser(null)
  setRole('citizen')
  setPage('report')
  setEmail('')
  setPassword('')
  setMessage('You have been logged out.')
}

  const stats = useMemo(() => ({
  total: reports.length,

  pending: reports.filter(r =>
    r.status === 'Pending' ||
    r.status === 'Submitted' ||
    r.status === 'Under review'
  ).length,

  resolved: reports.filter(
    r => r.status === 'Resolved'
  ).length,

}), [reports])

  function chooseFile(e) {
    const selected = e.target.files?.[0]
    if (!selected) return
    setFile(selected)
    setPreview(URL.createObjectURL(selected))
    setMessage('')
  }

async function submitReport(e) {
  e.preventDefault()

  if (!currentUser) {
    setMessage('Please sign in before submitting a report.')
    setPage('account')
    return
  }

  if (!file || !coordinates) {
    setMessage('Please upload a photo and select your location on the map.')
    return
  }

  setMessage('Submitting your report...')

  try {
    const report = await submitReportToAPI({
      description: `${location.trim() || 'Selected map location'} - ${details}`,
      latitude: coordinates[0],
      longitude: coordinates[1],
      image: file
    })

    setReports(prev => [report, ...prev])

    setMessage('Report submitted successfully!')

    setFile(null)
    setPreview('')
    setLocation('')
    setCoordinates(null)
    setDetails('')

    e.target.reset()
  } catch (error) {
    setMessage(error.message || 'Failed to submit report.')
  }
}
  
  async function signIn(e) {
  e.preventDefault()
  setMessage('Signing in...')

  try {
    await loginUser(email, password)

    const user = await getCurrentUser()

setCurrentUser(user)
setRole(user.role === 'admin' ? 'admin' : 'citizen')

if (user.role !== 'admin') {
  await loadMyReports()
} else {
  await loadAdminReports()
}

    setMessage('Login successful!')
    setPage(user.role === 'admin' ? 'admin' : 'dashboard')

    setPassword('')
  } catch (error) {
    localStorage.removeItem('roadwatch_token')
    setMessage(error.message || 'Login failed. Please try again.')
  }
}

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">R</div><div><strong>RoadWatch</strong><small>COMMUNITY ROAD SAFETY</small></div></div>
      <div className="nav-label">WORKSPACE</div>
      <button className={page === 'report' ? 'nav active' : 'nav'} onClick={() => setPage('report')}>＋ <span>Report a pothole</span></button>
      <button className={page === 'dashboard' ? 'nav active' : 'nav'} onClick={() => setPage('dashboard')}>▦ <span>Dashboard</span></button>
      {role === 'admin' && (
        <button
         className={page === 'admin' ? 'nav active' : 'nav'}
         onClick={() => setPage('admin')}
       >
         ⚙ <span>Admin panel</span>
        </button>
      )}      
      {currentUser ? (
  <button className="nav" onClick={logout}>
    ↪ <span>Logout</span>
  </button>
) : (
  <button
    className={page === 'account' ? 'nav active' : 'nav'}
    onClick={() => setPage('account')}
  >
    ◎ <span>Sign in</span>
  </button>
)}
      <div className="sidebar-bottom"><span className="online-dot"></span> Prototype environment <small>RoadWatch 2.0 · Frontend</small></div>
    </aside>

    <main className="main">
      <header className="topbar"><div><span className="eyebrow">ROAD SAFETY PLATFORM</span><h1>{page === 'report' ? 'Report a road issue' : page === 'dashboard' ? 'Community dashboard' : page === 'admin' ? 'Admin overview' : 'Welcome back'}</h1></div><div className="profile"><div className="avatar">RW</div><div><b>Guest user</b><small>Prototype account</small></div></div></header>

      {page === 'report' && <section className="content-grid">
        <div className="panel report-panel">
          <div className="section-heading"><div><span className="eyebrow">NEW SUBMISSION</span><h2>Help make roads safer</h2><p>Upload a clear photo and tell us where you spotted the pothole.</p></div><span className="step-pill">01 / REPORT</span></div>
          <form onSubmit={submitReport}>
            <label className="field-label">Pothole photo <span>Required</span></label>
            <label className="upload-box">
              {preview ? <img className="preview" src={preview} alt="Selected pothole preview" /> : <div className="upload-inner"><div className="upload-icon">↑</div><b>Choose a photo to upload</b><small>JPG, PNG or WEBP · Max 10 MB recommended</small><span className="browse">Browse files</span></div>}
              <input type="file" accept="image/png,image/jpeg,image/webp" onChange={chooseFile} />
            </label>
            {file && <div className="file-row">✓ {file.name}<button type="button" onClick={() => {setFile(null); setPreview('')}}>Remove</button></div>}
            <label className="field-label" htmlFor="location">Location <span>Required</span></label>
            <div className="input-wrap"><span>⌖</span><input id="location" value={location} onChange={e => setLocation(e.target.value)} placeholder="Enter road, area or landmark" /></div>
            <LocationPicker
            coordinates={coordinates}
            onLocationChange={setCoordinates}
            />
            <label className="field-label" htmlFor="details">Additional details <small>Optional</small></label>
            <textarea id="details" rows="3" value={details} onChange={e => setDetails(e.target.value)} placeholder="Describe the pothole, nearby landmark or any safety concern..." />
            {message && <div className="notice">{message}</div>}
            <button className="primary-btn" type="submit">Submit road report <span>→</span></button>
          </form>
        </div>
        <aside className="side-column">
          <div className="info-card dark-card"><div className="mini-icon">✦</div><span className="eyebrow">AI-ASSISTED REVIEW</span><h3>Smarter road reporting</h3><p>The planned AI service will analyse uploaded images and help identify potholes.</p><div className="tag">AI integration placeholder</div></div>
          <div className="info-card"><span className="eyebrow">HOW IT WORKS</span><div className="how-step"><b>1</b><div><strong>Upload a photo</strong><small>Share a clear image of the road issue.</small></div></div><div className="how-step"><b>2</b><div><strong>Add the location</strong><small>Help the response team find the spot.</small></div></div><div className="how-step"><b>3</b><div><strong>Track the report</strong><small>Follow its status from the dashboard.</small></div></div></div>
        </aside>
      </section>}

      {page === 'dashboard' && <section className="content"><div className="stats-grid"><Stat label="Total reports" value={stats.total} /><Stat label="Awaiting action" value={stats.pending} /><Stat label="Resolved" value={stats.resolved} /></div><div className="panel"><div className="section-heading"><div><h2>Recent reports</h2><p>Community-submitted road issues</p></div><span className="step-pill">LIVE DEMO DATA</span></div><ReportTable reports={reports} /></div></section>}

      {page === 'admin' && (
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

      {page === 'account' && <section className="account-wrap"><div className="panel account-panel"><div className="brand large"><div className="brand-mark">R</div><div><strong>RoadWatch</strong><small>COMMUNITY ROAD SAFETY</small></div></div><h2>Sign in to continue</h2><p>Access your reports and help improve local roads.</p><form onSubmit={signIn}><label className="field-label" htmlFor="email">Email address</label><input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" /><label className="field-label" htmlFor="password">Password</label><input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="Enter password" /><button className="primary-btn">Continue <span>→</span></button>{message && <div className="notice">{message}</div>}</form><small className="muted"> </small></div></section>}
      <footer>RoadWatch 2.0 <span>Building safer roads, together.</span></footer>
    </main>
  </div>
}

function Stat({label, value}) {
  return <div className="stat-card"><small>{label}</small><strong>{value}</strong><span>Prototype data</span></div>
}

function ReportTable({ reports, admin, onResolve }) {
  return (
    <div className="table-scroll">
      <table>
        <thead>
          <tr>
            <th>REPORT ID</th>
            <th>LOCATION / DESCRIPTION</th>
            <th>SEVERITY</th>
            <th>STATUS</th>
            <th>DATE</th>
            {admin && <th>ACTION</th>}
          </tr>
        </thead>

        <tbody>
          {reports.length === 0 ? (
            <tr>
              <td colSpan={admin ? 6 : 5}>
                No reports available.
              </td>
            </tr>
          ) : (
            reports.map(r => (
              <tr key={r.id}>
                <td className="report-id">
                  {String(r.id).startsWith('RW-')
                    ? r.id
                    : `RW-${r.id}`}
                </td>

                <td>
                  {r.location || r.description || 'Location unavailable'}
                </td>

                <td>
                  {r.severity || 'Pending AI analysis'}
                </td>

                <td>
                  <span
                    className={
                      'status ' +
                      (r.status === 'Resolved' ? 'resolved' : 'pending')
                    }
                  >
                    {r.status}
                  </span>
                </td>

                <td>
                  {r.created_at
                    ? new Date(r.created_at).toLocaleDateString()
                    : r.date || 'Not available'}
                </td>

                {admin && (
                  <td>
                    {r.status !== 'Resolved' ? (
                      <button
                        className="text-btn"
                        onClick={() => onResolve(r.id)}
                      >
                        Mark resolved
                      </button>
                    ) : '—'}
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

