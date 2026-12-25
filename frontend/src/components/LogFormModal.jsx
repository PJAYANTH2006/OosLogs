import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';

const EMPTY_FORM = {
  serviceName: '',
  environment: 'prod',
  status: 'healthy',
  version: '',
  notes: '',
};

const ENVIRONMENTS = ['dev', 'staging', 'prod'];
const STATUSES = ['healthy', 'degraded', 'down'];
const MAX_NOTES = 500;

export default function LogFormModal({ isOpen, onClose, onSave, editingLog }) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setErrors({});
    setSubmitError('');
    setSaving(false);
    setForm(
      editingLog
        ? {
            serviceName: editingLog.serviceName || '',
            environment: editingLog.environment || 'prod',
            status: editingLog.status || 'healthy',
            version: editingLog.version || '',
            notes: editingLog.notes || '',
          }
        : EMPTY_FORM
    );
  }, [isOpen, editingLog]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, saving, onClose]);

  if (!isOpen) return null;

  const setField = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (!form.serviceName.trim()) next.serviceName = 'Service name is required.';
    if (!form.version.trim()) next.version = 'Version is required.';
    if (form.notes.length > MAX_NOTES) next.notes = `Notes must be ${MAX_NOTES} characters or fewer.`;
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSubmitError('');
    if (!validate()) return;

    setSaving(true);
    try {
      await onSave({
        serviceName: form.serviceName.trim(),
        environment: form.environment,
        status: form.status,
        version: form.version.trim(),
        notes: form.notes.trim() || undefined,
      });
    } catch (err) {
      setSubmitError(
        err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.'
      );
      setSaving(false);
    }
  };

  const notesLeft = MAX_NOTES - form.notes.length;
  const isEditing = Boolean(editingLog);

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={isEditing ? 'Edit log' : 'New log'}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !saving) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">{isEditing ? 'Edit Log' : 'New Log'}</h2>
          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={saving}
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit} noValidate>
          {submitError && (
            <div className="form-backend-error" role="alert">
              {submitError}
            </div>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="log-serviceName">
              Service Name <span className="form-required">*</span>
            </label>
            <input
              id="log-serviceName"
              className={`form-input ${errors.serviceName ? 'has-error' : ''}`}
              type="text"
              value={form.serviceName}
              placeholder="e.g. payments-api"
              onChange={(e) => setField('serviceName', e.target.value)}
              disabled={saving}
            />
            {errors.serviceName && <p className="form-error">{errors.serviceName}</p>}
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="log-environment">
                Environment
              </label>
              <select
                id="log-environment"
                className="form-select"
                value={form.environment}
                onChange={(e) => setField('environment', e.target.value)}
                disabled={saving}
              >
                {ENVIRONMENTS.map((env) => (
                  <option key={env} value={env}>
                    {env}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="log-status">
                Status
              </label>
              <select
                id="log-status"
                className="form-select"
                value={form.status}
                onChange={(e) => setField('status', e.target.value)}
                disabled={saving}
              >
                {STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="log-version">
              Version <span className="form-required">*</span>
            </label>
            <input
              id="log-version"
              className={`form-input ${errors.version ? 'has-error' : ''}`}
              type="text"
              value={form.version}
              placeholder="e.g. 1.4.2"
              onChange={(e) => setField('version', e.target.value)}
              disabled={saving}
            />
            {errors.version && <p className="form-error">{errors.version}</p>}
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="log-notes">
              Notes
            </label>
            <textarea
              id="log-notes"
              className={`form-textarea ${errors.notes ? 'has-error' : ''}`}
              rows={4}
              value={form.notes}
              placeholder="What happened, what changed, what was rolled back..."
              onChange={(e) => setField('notes', e.target.value)}
              disabled={saving}
            />
            <div className="field-meta">
              {errors.notes ? (
                <p className="form-error">{errors.notes}</p>
              ) : (
                <span />
              )}
              <span className={`char-count ${notesLeft < 0 ? 'char-count-over' : ''}`}>
                {form.notes.length} / {MAX_NOTES}
              </span>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : isEditing ? 'Save Changes' : 'Create Log'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
