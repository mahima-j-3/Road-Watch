
import React from 'react'

export default function AdminDashboard({
  reports,
  onStatusChange
}) {
  const total = reports.length

  const pending = reports.filter(
    report => report.status === 'Pending'
  ).length

  const verified = reports.filter(
    report => report.status === 'Verified'
  ).length

  const resolved = reports.filter(
    report => report.status === 'Resolved'
  ).length

  const rejected = reports.filter(
    report => report.status === 'Rejected'
  ).length

  return (
    <section className="content">

      <div className="stats-grid">

        <div className="stat-card">
          <small>Total Reports</small>
          <strong>{total}</strong>
          <span>All submissions</span>
        </div>

        <div className="stat-card">
          <small>Pending Review</small>
          <strong>{pending}</strong>
          <span>Awaiting action</span>
        </div>

        <div className="stat-card">
          <small>Verified</small>
          <strong>{verified}</strong>
          <span>Accepted reports</span>
        </div>

        <div className="stat-card">
          <small>Resolved</small>
          <strong>{resolved}</strong>
          <span>Completed reports</span>
        </div>

      </div>

      <div className="panel">

        <div className="section-heading">
          <div>
            <h2>Manage Road Reports</h2>
            <p>
              Review and manage community road reports.
            </p>
          </div>

          <span className="step-pill">
            ADMIN PANEL
          </span>
        </div>

        <div className="table-scroll">

          <table>
            <thead>
              <tr>
                <th>REPORT ID</th>
                <th>DESCRIPTION / LOCATION</th>
                <th>COORDINATES</th>
                <th>STATUS</th>
                <th>DATE</th>
                <th>ACTION</th>
              </tr>
            </thead>

            <tbody>

              {reports.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    No reports available.
                  </td>
                </tr>
              ) : (
                reports.map(report => (

                  <tr key={report.id}>

                    <td className="report-id">
                      RW-{report.id}
                    </td>

                    <td>
                      {report.description || 'No description'}
                    </td>

                    <td>
                      {report.latitude != null &&
                       report.longitude != null
                        ? `${Number(report.latitude).toFixed(4)}, ${Number(report.longitude).toFixed(4)}`
                        : 'Not provided'}
                    </td>

                    <td>
                      <span className="status pending">
                        {report.status}
                      </span>
                    </td>

                    <td>
                      {report.created_at
                        ? new Date(report.created_at).toLocaleDateString()
                        : 'Not available'}
                    </td>

                    <td>
                      <div className="admin-actions">

                        {report.status === 'Pending' && (
                          <button
                            className="text-btn"
                            onClick={() =>
                              onStatusChange(
                                report.id,
                                'Verified'
                              )
                            }
                          >
                            Verify
                          </button>
                        )}

                        {report.status !== 'Resolved' &&
                         report.status !== 'Rejected' && (
                          <>
                            <button
                              className="text-btn"
                              onClick={() =>
                                onStatusChange(
                                  report.id,
                                  'Resolved'
                                )
                              }
                            >
                              Resolve
                            </button>

                            <button
                              className="reject-btn"
                              onClick={() =>
                                onStatusChange(
                                  report.id,
                                  'Rejected'
                                )
                              }
                            >
                              Reject
                            </button>
                          </>
                        )}

                      </div>
                    </td>

                  </tr>

                ))
              )}

            </tbody>
          </table>

        </div>
      </div>

    </section>
  )
}
