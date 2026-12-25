import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Server, RefreshCw } from 'lucide-react';
import { getLogs, createLog, updateLog, deleteLog } from './services/api';
import SummaryCards from './components/SummaryCards';
import LogFormModal from './components/LogFormModal';

const ENVIRONMENTS = ['dev', 'staging', 'prod'];
const STATUSES = ['healthy', 'degraded', 'down'];

function formatDate(value) {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '—' : d.toLocaleString();
}

export default function App() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [environment, setEnvironment] = useState('');
  const [status, setStatus] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLog, setEditingLog] = useState(null);

  const loadLogs = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (environment) params.environment = environment;
      if (status) params.status = status;
      if (search.trim()) params.search = search.trim();

      const data = await getLogs(params);
      const list = Array.isArray(data) ? data : data?.data ?? [];
      setLogs(list);
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || 'Failed to load logs from the server.'
      );
      setLogs([]);
    } finally {
      setLoading(false);
    }
  }, [environment, status, search]);

  useEffect(() => {
    const timer = setTimeout(loadLogs, 250);
    return () => clearTimeout(timer);
  }, [loadLogs]);

  const openCreate = () => {
    setEditingLog(null);
    setModalOpen(true);
  };

  const openEdit = (log) => {
    setEditingLog(log);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingLog(null);
  };

  const handleSave = async (payload) => {
    if (editingLog?._id) {
      await updateLog(editingLog._id, payload);
    } else {
      await createLog(payload);
    }
    closeModal();
    await loadLogs();
  };

  const handleDelete = async (log) => {
    const label = log.serviceName || 'this log';
    if (!window.confirm(`Delete the log for "${label}"?`)) return;
    try {
      await deleteLog(log._id);
      await loadLogs();
    } catch (err) {
      setError(
        err?.response?.data?.message || err?.message || 'Failed to delete the log.'
      );
    }
  };

  const hasFilters = Boolean(search || environment || status);

  return (
    <div className="app-shell">
      <div className="app-container">
        <header className="app-header">
          <div className="brand">
            <span className="brand-icon">
              <Server size={20} />
            </span>
            <div>
              <h1 className="brand-title">OpsLog</h1>
              <p className="brand-subtitle">Deployment &amp; Incident Log Tracker</p>
            </div>
          </div>

          <div className="header-actions">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={loadLogs}
              disabled={loading}
              title="Refresh"
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={openCreate}>
              <Plus size={16} />
              <span>New Log</span>
            </button>
          </div>
        </header>

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            <button type="button" className="error-banner-close" onClick={() => setError('')}>
              Dismiss
            </button>
          </div>
        )}

        <section className="summary-section">
          <SummaryCards logs={logs} />
        </section>

        <section className="filters">
          <div className="search-wrap">
            <Search size={16} className="search-icon" />
            <input
              className="input search-input"
              type="text"
              value={search}
              placeholder="Search service or version..."
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            value={environment}
            onChange={(e) => setEnvironment(e.target.value)}
            aria-label="Filter by environment"
          >
            <option value="">All environments</option>
            {ENVIRONMENTS.map((env) => (
              <option key={env} value={env}>
                {env}
              </option>
            ))}
          </select>

          <select
            className="select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All statuses</option>
            {STATUSES.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button
              type="button"
              className="btn btn-ghost btn-reset"
              onClick={() => {
                setSearch('');
                setEnvironment('');
                setStatus('');
              }}
            >
              Clear
            </button>
          )}
        </section>

        <section className="table-card">
          {loading ? (
            <div className="state-block">
              <span className="spinner" />
              <p className="state-text">Loading logs...</p>
            </div>
          ) : logs.length === 0 ? (
            <div className="state-block">
              <span className="state-icon">
                <Server size={22} />
              </span>
              <h3 className="state-title">
                {hasFilters ? 'No matching logs' : 'No logs yet'}
              </h3>
              <p className="state-text">
                {hasFilters
                  ? 'Try clearing your filters or changing the search term.'
                  : 'Record your first deployment or incident to get started.'}
              </p>
              {!hasFilters && (
                <button type="button" className="btn btn-primary" onClick={openCreate}>
                  <Plus size={16} />
                  <span>New Log</span>
                </button>
              )}
            </div>
          ) : (
            <div className="table-wrap">
              <table className="log-table">
                <thead>
                  <tr>
                    <th>Service</th>
                    <th>Environment</th>
                    <th>Status</th>
                    <th>Version</th>
                    <th>Notes</th>
                    <th>Created</th>
                    <th className="col-actions">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td data-label="Service" className="cell-service">
                        {log.serviceName}
                      </td>
                      <td data-label="Environment">
                        <span className="env-tag">{log.environment || '—'}</span>
                      </td>
                      <td data-label="Status">
                        <span className={`badge badge-${log.status || 'unknown'}`}>
                          <span className="badge-dot" />
                          {log.status || 'unknown'}
                        </span>
                      </td>
                      <td data-label="Version" className="cell-version">
                        {log.version}
                      </td>
                      <td data-label="Notes" className="cell-notes">
                        {log.notes ? (
                          <span title={log.notes}>{log.notes}</span>
                        ) : (
                          <span className="muted">—</span>
                        )}
                      </td>
                      <td data-label="Created" className="cell-date">
                        {formatDate(log.createdAt)}
                      </td>
                      <td data-label="Actions" className="col-actions">
                        <div className="row-actions">
                          <button
                            type="button"
                            className="icon-btn icon-btn-edit"
                            onClick={() => openEdit(log)}
                            title="Edit"
                            aria-label={`Edit ${log.serviceName}`}
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            className="icon-btn icon-btn-delete"
                            onClick={() => handleDelete(log)}
                            title="Delete"
                            aria-label={`Delete ${log.serviceName}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <LogFormModal
        isOpen={modalOpen}
        onClose={closeModal}
        onSave={handleSave}
        editingLog={editingLog}
      />
    </div>
  );
}
