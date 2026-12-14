
import { useEffect, useState } from "react";
import "./App.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/monitors"
).replace(/\/+$/, "");

const initialForm = {
  name: "",
  url: "",
  method: "GET",
  intervalSeconds: 60,
};

function App() {
  const [monitors, setMonitors] = useState([]);
  const [history, setHistory] = useState([]);
  const [activePage, setActivePage] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [checkingId, setCheckingId] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [selectedMonitor, setSelectedMonitor] = useState("all");
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchMonitors = async () => {
    try {
      const response = await fetch(API_URL);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load APIs.");
      }

      setMonitors(result.data || []);
      setError("");
    } catch (err) {
      setError(err.message || "Backend connection failed.");
    } finally {
      setLoading(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const activeMonitors =
        selectedMonitor === "all"
          ? monitors
          : monitors.filter((item) => item._id === selectedMonitor);

      const results = await Promise.all(
        activeMonitors.map(async (monitor) => {
          const response = await fetch(`${API_URL}/${monitor._id}/history`);
          const result = await response.json();

          if (!response.ok) {
            throw new Error(result.message || "Unable to load history.");
          }

          return (result.data || []).map((item) => ({
            ...item,
            monitorName: monitor.name,
            monitorUrl: monitor.url,
          }));
        })
      );

      const combined = results
        .flat()
        .sort(
          (a, b) =>
            new Date(b.checkedAt).getTime() -
            new Date(a.checkedAt).getTime()
        );

      setHistory(combined);
    } catch (err) {
      setError(err.message || "Unable to load monitoring history.");
    }
  };

  useEffect(() => {
    fetchMonitors();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return undefined;

    const timer = setInterval(fetchMonitors, 15000);
    return () => clearInterval(timer);
  }, [autoRefresh]);

  useEffect(() => {
    if (activePage === "Monitoring History" && monitors.length) {
      fetchHistory();
    }
  }, [activePage, monitors, selectedMonitor]);

  const showMessage = (message) => {
    setNotice(message);
    setTimeout(() => setNotice(""), 3000);
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm(initialForm);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (monitor) => {
    setEditingId(monitor._id);
    setForm({
      name: monitor.name,
      url: monitor.url,
      method: monitor.method,
      intervalSeconds: monitor.intervalSeconds,
    });
    setError("");
    setShowForm(true);
  };

  const handleFormSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      const payload = {
        ...form,
        name: form.name.trim(),
        url: form.url.trim(),
        intervalSeconds: Number(form.intervalSeconds),
      };

      const url = editingId ? `${API_URL}/${editingId}` : API_URL;
      const method = editingId ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save API.");
      }

      setShowForm(false);
      setEditingId(null);
      setForm(initialForm);
      await fetchMonitors();
      showMessage(editingId ? "API updated successfully." : "API added successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCheck = async (id) => {
    setCheckingId(id);
    setError("");

    try {
      const response = await fetch(`${API_URL}/${id}/check`, {
        method: "POST",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Health check failed.");
      }

      await fetchMonitors();
      showMessage("Health check completed successfully.");
    } catch (err) {
      setError(err.message);
    } finally {
      setCheckingId("");
    }
  };

  const handleToggle = async (monitor) => {
    setError("");

    try {
      const response = await fetch(`${API_URL}/${monitor._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !monitor.isActive }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update monitor.");
      }

      await fetchMonitors();
      showMessage(
        monitor.isActive ? "Monitoring paused." : "Monitoring activated."
      );
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDelete = async (monitor) => {
    const confirmed = window.confirm(
      `Delete "${monitor.name}" and its check history?`
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`${API_URL}/${monitor._id}`, {
        method: "DELETE",
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to delete API.");
      }

      await fetchMonitors();
      showMessage("API and its history deleted.");
    } catch (err) {
      setError(err.message);
    }
  };

  const total = monitors.length;
  const online = monitors.filter((item) => item.status === "UP").length;
  const offline = monitors.filter((item) => item.status === "DOWN").length;
  const responseValues = monitors
    .map((item) => item.responseTimeMs)
    .filter((value) => typeof value === "number");
  const averageResponse = responseValues.length
    ? Math.round(
        responseValues.reduce((sum, value) => sum + value, 0) /
          responseValues.length
      )
    : 0;

  const formatDate = (date) =>
    date ? new Date(date).toLocaleString() : "Not checked yet";

  const renderMonitorCards = () => (
    <div className="monitor-grid">
      {monitors.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">◉</div>
          <h3>No APIs registered</h3>
          <p>Add your first API endpoint to start monitoring.</p>
          <button className="primary-btn" onClick={openAddForm}>
            + Add API
          </button>
        </div>
      ) : (
        monitors.map((monitor) => (
          <article className="monitor-card" key={monitor._id}>
            <div className="monitor-card-top">
              <div>
                <h3>{monitor.name}</h3>
                <a href={monitor.url} target="_blank" rel="noreferrer">
                  {monitor.url}
                </a>
              </div>
              <span
                className={`status ${
                  monitor.status === "UP"
                    ? "status-up"
                    : monitor.status === "DOWN"
                    ? "status-down"
                    : "status-pending"
                }`}
              >
                {monitor.status}
              </span>
            </div>

            <div className="monitor-details">
              <div>
                <span>Method</span>
                <strong>{monitor.method}</strong>
              </div>
              <div>
                <span>Response</span>
                <strong>
                  {monitor.responseTimeMs != null
                    ? `${monitor.responseTimeMs} ms`
                    : "—"}
                </strong>
              </div>
              <div>
                <span>HTTP Status</span>
                <strong>{monitor.lastStatusCode || "—"}</strong>
              </div>
              <div>
                <span>Interval</span>
                <strong>{monitor.intervalSeconds}s</strong>
              </div>
            </div>

            <div className="last-checked">
              Last checked: {formatDate(monitor.lastCheckedAt)}
            </div>

            {monitor.failureMessage && monitor.status === "DOWN" && (
              <p className="failure-message">{monitor.failureMessage}</p>
            )}

            <div className="card-actions">
              <button
                className="primary-btn small-btn"
                onClick={() => handleCheck(monitor._id)}
                disabled={checkingId === monitor._id}
              >
                {checkingId === monitor._id ? "Checking..." : "Check Now"}
              </button>
              <button
                className="secondary-btn small-btn"
                onClick={() => openEditForm(monitor)}
              >
                Edit
              </button>
              <button
                className="secondary-btn small-btn"
                onClick={() => handleToggle(monitor)}
              >
                {monitor.isActive ? "Pause" : "Activate"}
              </button>
              <button
                className="danger-btn small-btn"
                onClick={() => handleDelete(monitor)}
              >
                Delete
              </button>
            </div>
          </article>
        ))
      )}
    </div>
  );

  const renderHistory = () => (
    <section className="content-panel">
      <div className="section-heading history-heading">
        <div>
          <h2>Monitoring History</h2>
          <p>Recent health checks for your registered API endpoints.</p>
        </div>
        <select
          value={selectedMonitor}
          onChange={(event) => setSelectedMonitor(event.target.value)}
        >
          <option value="all">All APIs</option>
          {monitors.map((monitor) => (
            <option key={monitor._id} value={monitor._id}>
              {monitor.name}
            </option>
          ))}
        </select>
      </div>

      {history.length === 0 ? (
        <div className="empty-state">
          <h3>No monitoring history yet</h3>
          <p>Run a health check to create your first history record.</p>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>API</th>
                <th>Status</th>
                <th>Response Time</th>
                <th>HTTP Code</th>
                <th>Checked At</th>
              </tr>
            </thead>
            <tbody>
              {history.map((item) => (
                <tr key={item._id}>
                  <td>
                    <strong>{item.monitorName}</strong>
                    <small>{item.monitorUrl}</small>
                  </td>
                  <td>
                    <span
                      className={`status ${
                        item.status === "UP" ? "status-up" : "status-down"
                      }`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td>
                    {item.responseTimeMs != null
                      ? `${item.responseTimeMs} ms`
                      : "—"}
                  </td>
                  <td>{item.statusCode || "—"}</td>
                  <td>{formatDate(item.checkedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">◉</div>
          <div>
            <h2>Monitor</h2>
            <span>API HEALTH SYSTEM</span>
          </div>
        </div>

        <p className="menu-label">MAIN MENU</p>
        <nav className="side-nav">
          {[
            ["Dashboard", "▦"],
            ["API Endpoints", "◉"],
            ["Monitoring History", "◷"],
            ["Settings", "⚙"],
          ].map(([page, icon]) => (
            <button
              key={page}
              className={activePage === page ? "nav-item active" : "nav-item"}
              onClick={() => {
                setActivePage(page);
                setError("");
              }}
            >
              <span>{icon}</span>
              {page}
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <span className="live-dot"></span>
          Backend connection
          <strong>Local server</strong>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div>
            <span className="eyebrow">MONITORING WORKSPACE</span>
            <h1>API Health Monitor</h1>
          </div>
          <button className="primary-btn" onClick={openAddForm}>
            + Add API
          </button>
        </header>

        {error && (
          <div className="alert alert-error">
            {error}
            <button onClick={() => setError("")}>×</button>
          </div>
        )}

        {notice && <div className="alert alert-success">{notice}</div>}

        {loading ? (
          <div className="loading-state">Loading your monitoring dashboard...</div>
        ) : (
          <>
            {activePage === "Dashboard" && (
              <>
                <div className="page-intro">
                  <h2>Dashboard Overview</h2>
                  <p>Monitor your API performance and availability.</p>
                </div>

                <section className="stats-grid">
                  <div className="stat-card">
                    <span>Total APIs</span>
                    <strong>{total}</strong>
                    <small>Registered endpoints</small>
                  </div>
                  <div className="stat-card">
                    <span>Online APIs</span>
                    <strong className="green-text">{online}</strong>
                    <small>Currently operational</small>
                  </div>
                  <div className="stat-card">
                    <span>Offline APIs</span>
                    <strong className="red-text">{offline}</strong>
                    <small>Need attention</small>
                  </div>
                  <div className="stat-card">
                    <span>Avg Response Time</span>
                    <strong>{averageResponse} ms</strong>
                    <small>Across checked APIs</small>
                  </div>
                </section>

                <section className="content-panel">
                  <div className="section-heading">
                    <div>
                      <h2>Monitored APIs</h2>
                      <p>Your registered API endpoints.</p>
                    </div>
                    <button className="text-btn" onClick={() => setActivePage("API Endpoints")}>
                      View all →
                    </button>
                  </div>
                  {renderMonitorCards()}
                </section>
              </>
            )}

            {activePage === "API Endpoints" && (
              <section className="content-panel">
                <div className="section-heading">
                  <div>
                    <h2>API Endpoints</h2>
                    <p>Manage, edit and control your API monitors.</p>
                  </div>
                  <button className="primary-btn" onClick={openAddForm}>
                    + Add API
                  </button>
                </div>
                {renderMonitorCards()}
              </section>
            )}

            {activePage === "Monitoring History" && renderHistory()}

            {activePage === "Settings" && (
              <section className="content-panel settings-panel">
                <h2>Settings</h2>
                <p>Configure dashboard preferences and view system details.</p>

                <div className="setting-row">
                  <div>
                    <strong>Automatic dashboard refresh</strong>
                    <p>Refresh API status data every 15 seconds.</p>
                  </div>
                  <label className="switch">
                    <input
                      type="checkbox"
                      checked={autoRefresh}
                      onChange={(event) => setAutoRefresh(event.target.checked)}
                    />
                    <span className="switch-slider"></span>
                  </label>
                </div>

                <div className="setting-row">
                  <div>
                    <strong>Backend API URL</strong>
                    <p>{API_URL}</p>
                  </div>
                  <span className="settings-value">Connected locally</span>
                </div>

                <div className="setting-row">
                  <div>
                    <strong>Automatic monitoring</strong>
                    <p>Server scheduler checks active monitors based on their configured intervals.</p>
                  </div>
                  <span className="settings-value">Server managed</span>
                </div>

                <div className="setting-row">
                  <div>
                    <strong>Monitoring interval</strong>
                    <p>Set the interval individually when adding or editing an API.</p>
                  </div>
                  <span className="settings-value">10 seconds minimum</span>
                </div>

                <button className="secondary-btn" onClick={fetchMonitors}>
                  Refresh dashboard data
                </button>
              </section>
            )}
          </>
        )}
      </main>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-card" onClick={(event) => event.stopPropagation()}>
            <div className="modal-heading">
              <div>
                <h2>{editingId ? "Edit API Monitor" : "Add New API"}</h2>
                <p>Enter the endpoint details below.</p>
              </div>
              <button
                className="close-btn"
                onClick={() => setShowForm(false)}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleFormSubmit}>
              <label>
                API Name
                <input
                  type="text"
                  placeholder="Example: Google API"
                  value={form.name}
                  onChange={(event) =>
                    setForm({ ...form, name: event.target.value })
                  }
                  required
                />
              </label>

              <label>
                API URL
                <input
                  type="url"
                  placeholder="https://example.com"
                  value={form.url}
                  onChange={(event) =>
                    setForm({ ...form, url: event.target.value })
                  }
                  required
                />
              </label>

              <div className="form-row">
                <label>
                  HTTP Method
                  <select
                    value={form.method}
                    onChange={(event) =>
                      setForm({ ...form, method: event.target.value })
                    }
                  >
                    <option value="GET">GET</option>
                    <option value="HEAD">HEAD</option>
                  </select>
                </label>

                <label>
                  Interval
                  <select
                    value={form.intervalSeconds}
                    onChange={(event) =>
                      setForm({
                        ...form,
                        intervalSeconds: Number(event.target.value),
                      })
                    }
                  >
                    <option value={10}>10 seconds</option>
                    <option value={30}>30 seconds</option>
                    <option value={60}>60 seconds</option>
                    <option value={120}>2 minutes</option>
                    <option value={300}>5 minutes</option>
                  </select>
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setShowForm(false)}
                >
                  Cancel
                </button>
                <button className="primary-btn" type="submit" disabled={saving}>
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Add API"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;


