export default function HomePage() {
  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-10">
          {/* Header */}
          <div className="d-flex align-items-center justify-content-between pb-4 mb-4 border-bottom">
            <div>
              <span className="badge bg-primary mb-2">Offline Messaging Engine & Chaos Lab</span>
              <h1 className="h2 fw-bold text-dark mb-1">Unified Business Social Hub</h1>
              <p className="text-muted mb-0">
                Reliable multi-platform messaging engine running offline against local platform simulators with embedded SQLite storage.
              </p>
            </div>
            <div className="text-end">
              <span className="badge bg-success-subtle text-success border border-success px-3 py-2">
                ● Embedded Offline Stack Ready
              </span>
            </div>
          </div>

          {/* System Overview Cards */}
          <div className="row g-4 mb-4">
            <div className="col-md-4">
              <div className="card h-100 shadow-sm border-0 bg-white p-3">
                <div className="card-body">
                  <h6 className="text-muted text-uppercase fw-semibold mb-2" style={{ fontSize: '0.8rem' }}>
                    Planned: Chaos Lab
                  </h6>
                  <h4 className="fw-bold mb-3">4 Local Simulators</h4>
                  <ul className="list-unstyled text-secondary small mb-0">
                    <li className="mb-1">○ Facebook, Instagram, WhatsApp & Telegram</li>
                    <li className="mb-1">○ Seeded virtual clock & exact replay</li>
                    <li className="mb-1">○ Failure schedule shrinking</li>
                    <li className="mb-1">○ 429 rate limits & 24h reply windows</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card h-100 shadow-sm border-0 bg-white p-3">
                <div className="card-body">
                  <h6 className="text-muted text-uppercase fw-semibold mb-2" style={{ fontSize: '0.8rem' }}>
                    Embedded Storage
                  </h6>
                  <h4 className="fw-bold mb-3">SQLite & Event Log</h4>
                  <ul className="list-unstyled text-secondary small mb-0">
                    <li className="mb-1">✔ Zero Docker & zero external services</li>
                    <li className="mb-1">✔ Prisma ORM on local SQLite</li>
                    <li className="mb-1">✔ Append-only JSONL event log</li>
                    <li className="mb-1">✔ SQLite-backed job queue & DLQ</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card h-100 shadow-sm border-0 bg-white p-3">
                <div className="card-body">
                  <h6 className="text-muted text-uppercase fw-semibold mb-2" style={{ fontSize: '0.8rem' }}>
                    Planned: Reliability Core
                  </h6>
                  <h4 className="fw-bold mb-3">Convergent Threads</h4>
                  <ul className="list-unstyled text-secondary small mb-0">
                    <li className="mb-1">○ Convergent state (edits, deletes, late arrivals)</li>
                    <li className="mb-1">○ Idempotent webhook ingestion</li>
                    <li className="mb-1">○ Per-account backoff & isolation</li>
                    <li className="mb-1">✔ Multi-tenant workspace scoping</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Architecture Status Panel */}
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-white py-3 border-bottom">
              <h5 className="mb-0 fw-bold">Core Engine Components</h5>
            </div>
            <div className="card-body p-0">
              <div className="table-responsive">
                <table className="table table-hover align-middle mb-0">
                  <thead className="table-light">
                    <tr>
                      <th scope="col" className="ps-4">Component</th>
                      <th scope="col">Location</th>
                      <th scope="col">Status</th>
                      <th scope="col" className="pe-4">Description</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="ps-4 fw-semibold">Embedded SQLite Schema</td>
                      <td><code>prisma/schema.prisma</code></td>
                      <td><span className="badge bg-success">Configured</span></td>
                      <td className="pe-4 text-secondary small">Multi-tenant tables, convergent message state, event log, and SQLite job queue</td>
                    </tr>
                    <tr>
                      <td className="ps-4 fw-semibold">Append-Only Event Log</td>
                      <td><code>src/lib/event-log.js</code></td>
                      <td><span className="badge bg-success">Ready</span></td>
                      <td className="pe-4 text-secondary small">Local JSONL log with idempotency tracking for deterministic replay</td>
                    </tr>
                    <tr>
                      <td className="ps-4 fw-semibold">SQLite Queue & Worker</td>
                      <td><code>src/lib/job-queue.js</code> & <code>workers/</code></td>
                      <td><span className="badge bg-success">Ready</span></td>
                      <td className="pe-4 text-secondary small">Embedded persistent queue with exponential backoff retries and replayable DLQ</td>
                    </tr>
                    <tr>
                      <td className="ps-4 fw-semibold">Credential Encryption</td>
                      <td><code>src/lib/crypto.js</code></td>
                      <td><span className="badge bg-success">Ready</span></td>
                      <td className="pe-4 text-secondary small">AES-256-GCM authenticated encryption for local simulator tokens</td>
                    </tr>
                    <tr>
                      <td className="ps-4 fw-semibold">Provider Interface</td>
                      <td><code>src/integrations/</code></td>
                      <td><span className="badge bg-success">Ready</span></td>
                      <td className="pe-4 text-secondary small">Standard adapter contract & registry for simulated social platforms</td>
                    </tr>
                    <tr>
                      <td className="ps-4 fw-semibold">State Management</td>
                      <td><code>src/store/</code></td>
                      <td><span className="badge bg-success">Configured</span></td>
                      <td className="pe-4 text-secondary small">Redux Toolkit store with auth, workspace, and UI slices</td>
                    </tr>
                    <tr>
                      <td className="ps-4 fw-semibold">API Envelope</td>
                      <td><code>src/lib/api-response.js</code></td>
                      <td><span className="badge bg-success">Configured</span></td>
                      <td className="pe-4 text-secondary small">Consistent <code>{'{ success, data, error, pagination }'}</code> contract</td>
                    </tr>
                    <tr>
                      <td className="ps-4 fw-semibold">Health Check Route</td>
                      <td><code>src/app/api/health</code></td>
                      <td><span className="badge bg-success">Operational</span></td>
                      <td className="pe-4 text-secondary small">Embedded SQLite probe, event-log stats, and job-queue counts</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Quick Actions / Links */}
          <div className="d-flex align-items-center justify-content-between p-3 bg-white rounded border">
            <div>
              <strong>Offline Foundation Ready:</strong> Zero Docker, zero external services, 100% synthetic local data.
            </div>
            <div>
              <a
                href="/api/health"
                target="_blank"
                rel="noreferrer"
                className="btn btn-sm btn-outline-primary me-2"
              >
                Inspect Health API
              </a>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
