import Link from 'next/link';

export default function HomePage() {
  return (
    <main className="container py-5">
      <div className="row justify-content-center">
        <div className="col-lg-10">
          {/* Header */}
          <div className="d-flex align-items-center justify-content-between pb-4 mb-4 border-bottom">
            <div>
              <span className="badge bg-primary mb-2">Phase 0: Architecture & Discovery</span>
              <h1 className="h2 fw-bold text-dark mb-1">Unified Business Social Hub</h1>
              <p className="text-muted mb-0">
                Multi-tenant social media customer communication platform & omnichannel inbox.
              </p>
            </div>
            <div className="text-end">
              <span className="badge bg-success-subtle text-success border border-success px-3 py-2">
                ● Architecture Initialized
              </span>
            </div>
          </div>

          {/* System Overview Cards */}
          <div className="row g-4 mb-4">
            <div className="col-md-4">
              <div className="card h-100 shadow-sm border-0 bg-white p-3">
                <div className="card-body">
                  <h6 className="text-muted text-uppercase fw-semibold mb-2" style={{ fontSize: '0.8rem' }}>
                    Application Stack
                  </h6>
                  <h4 className="fw-bold mb-3">Next.js 14 App Router</h4>
                  <ul className="list-unstyled text-secondary small mb-0">
                    <li className="mb-1">✔ JavaScript ES6+ (No TypeScript)</li>
                    <li className="mb-1">✔ React Bootstrap 5 & Icons</li>
                    <li className="mb-1">✔ Redux Toolkit & Thunks</li>
                    <li className="mb-1">✔ Formik & Yup Validation</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card h-100 shadow-sm border-0 bg-white p-3">
                <div className="card-body">
                  <h6 className="text-muted text-uppercase fw-semibold mb-2" style={{ fontSize: '0.8rem' }}>
                    Data & Infrastructure
                  </h6>
                  <h4 className="fw-bold mb-3">PostgreSQL & Redis</h4>
                  <ul className="list-unstyled text-secondary small mb-0">
                    <li className="mb-1">✔ Prisma ORM Multi-tenant Schema</li>
                    <li className="mb-1">✔ Redis & BullMQ Queues</li>
                    <li className="mb-1">✔ AES-256-GCM Token Encryption</li>
                    <li className="mb-1">✔ Background Node.js Workers</li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="col-md-4">
              <div className="card h-100 shadow-sm border-0 bg-white p-3">
                <div className="card-body">
                  <h6 className="text-muted text-uppercase fw-semibold mb-2" style={{ fontSize: '0.8rem' }}>
                    Multi-Tenant Security
                  </h6>
                  <h4 className="fw-bold mb-3">Workspace Isolation</h4>
                  <ul className="list-unstyled text-secondary small mb-0">
                    <li className="mb-1">✔ Role-Based Access Control (RBAC)</li>
                    <li className="mb-1">✔ Mandatory Tenant-Scoped Queries</li>
                    <li className="mb-1">✔ Social Provider Adapter Pattern</li>
                    <li className="mb-1">✔ Standardized API Response Envelope</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Architecture Status Panel */}
          <div className="card shadow-sm border-0 mb-4">
            <div className="card-header bg-white py-3 border-bottom">
              <h5 className="mb-0 fw-bold">Phase 0 Architectural Components</h5>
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
                      <td className="ps-4 fw-semibold">Database Schema</td>
                      <td><code>prisma/schema.prisma</code></td>
                      <td><span className="badge bg-success">Configured & Generated</span></td>
                      <td className="pe-4 text-secondary small">14 models: User, Business, Workspace, SocialAccount, Conversation, Customer, etc.</td>
                    </tr>
                    <tr>
                      <td className="ps-4 fw-semibold">Prisma Client</td>
                      <td><code>src/lib/db.js</code></td>
                      <td><span className="badge bg-success">Active Singleton</span></td>
                      <td className="pe-4 text-secondary small">Connection pooling & lifecycle management</td>
                    </tr>
                    <tr>
                      <td className="ps-4 fw-semibold">Redis & BullMQ</td>
                      <td><code>src/lib/redis.js</code> & <code>workers/</code></td>
                      <td><span className="badge bg-success">Configured</span></td>
                      <td className="pe-4 text-secondary small">Separate background worker process for asynchronous processing</td>
                    </tr>
                    <tr>
                      <td className="ps-4 fw-semibold">Credential Encryption</td>
                      <td><code>src/lib/crypto.js</code></td>
                      <td><span className="badge bg-success">Ready</span></td>
                      <td className="pe-4 text-secondary small">AES-256-GCM authenticated encryption for OAuth access & refresh tokens</td>
                    </tr>
                    <tr>
                      <td className="ps-4 fw-semibold">Provider Interface</td>
                      <td><code>src/integrations/</code></td>
                      <td><span className="badge bg-success">Ready</span></td>
                      <td className="pe-4 text-secondary small">Standard adapter contract & centralized registry for social platforms</td>
                    </tr>
                    <tr>
                      <td className="ps-4 fw-semibold">State Management</td>
                      <td><code>src/store/</code></td>
                      <td><span className="badge bg-success">Configured</span></td>
                      <td className="pe-4 text-secondary small">Redux Toolkit store with auth, workspace, and ui slices</td>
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
                      <td className="pe-4 text-secondary small">System health, database probe, and Redis diagnostics</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Quick Actions / Links */}
          <div className="d-flex align-items-center justify-content-between p-3 bg-white rounded border">
            <div>
              <strong>Phase 0 Complete:</strong> Awaiting user approval to proceed to <strong>Phase 1: UI Foundation and Design System</strong>.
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

