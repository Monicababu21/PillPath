import { useState } from 'react';
import { AlertCircle, Save } from 'lucide-react';
import { Link } from 'react-router-dom';

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

function isValidCalendarDate(dateStr) {
  if (!DATE_PATTERN.test(dateStr)) return false;
  const [y, m, d] = dateStr.split('-').map(Number);
  const parsed = new Date(y, m - 1, d);
  return (
    parsed.getFullYear() === y &&
    parsed.getMonth() === m - 1 &&
    parsed.getDate() === d
  );
}

export default function MedicineForm({
  initialValues,
  onSubmit,
  submitLabel = 'Save Medicine',
  isSubmitting = false,
  serverError = '',
  serverFieldErrors = {},
  showStatusField = false,
  showSamplePresets = false,
  cancelTo = '/dashboard',
}) {
  const [form, setForm] = useState(initialValues);
  const [errors, setErrors] = useState({});

  const mergedErrors = { ...serverFieldErrors, ...errors };

  function validate() {
    const nextErrors = {};
    const name = form.name.trim();
    const dosage = form.dosage.trim();

    if (!name) {
      nextErrors.name = 'Medicine name is required.';
    } else if (name.length > 120) {
      nextErrors.name = 'Medicine name cannot exceed 120 characters.';
    }

    if (!dosage) {
      nextErrors.dosage = 'Dosage is required.';
    } else if (dosage.length > 80) {
      nextErrors.dosage = 'Dosage cannot exceed 80 characters.';
    }

    if (!form.date) {
      nextErrors.date = 'Scheduled date is required.';
    } else if (!isValidCalendarDate(form.date)) {
      nextErrors.date = 'Please choose a valid calendar date.';
    }

    if (!form.time) {
      nextErrors.time = 'Scheduled time is required.';
    } else if (!TIME_PATTERN.test(form.time)) {
      nextErrors.time = 'Please enter a valid 24-hour time (HH:MM).';
    }

    if (form.notes && form.notes.length > 500) {
      nextErrors.notes = 'Notes cannot exceed 500 characters.';
    }

    return nextErrors;
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  }

  function applySamplePreset(preset) {
    setForm((prev) => ({
      ...prev,
      name: preset.name,
      dosage: preset.dosage,
      notes: preset.notes,
    }));
    setErrors((prev) => ({ ...prev, name: '', dosage: '' }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const payload = {
      name: form.name.trim(),
      dosage: form.dosage.trim(),
      date: form.date,
      time: form.time,
      notes: form.notes.trim(),
    };
    if (showStatusField && form.status) {
      payload.status = form.status;
    }

    onSubmit(payload);
  }

  return (
    <div className="card form-card">
      {showSamplePresets && (
        <div style={{ marginBottom: 18 }}>
          <div className="form-hint" style={{ marginBottom: 8 }}>
            Quick sample entries:
          </div>
          <div className="sample-presets">
            <button
              type="button"
              className="sample-chip"
              onClick={() =>
                applySamplePreset({
                  name: 'Vitamin D3',
                  dosage: '1000 IU',
                  notes: 'Sample daily supplement with breakfast',
                })
              }
            >
              Vitamin D3 · 1000 IU
            </button>
            <button
              type="button"
              className="sample-chip"
              onClick={() =>
                applySamplePreset({
                  name: 'Omega-3 Fish Oil',
                  dosage: '1000 mg',
                  notes: 'Sample midday dose with a meal',
                })
              }
            >
              Omega-3 · 1000 mg
            </button>
            <button
              type="button"
              className="sample-chip"
              onClick={() =>
                applySamplePreset({
                  name: 'Magnesium Glycinate',
                  dosage: '200 mg',
                  notes: 'Sample evening dose with water',
                })
              }
            >
              Magnesium · 200 mg
            </button>
          </div>
        </div>
      )}

      {serverError && (
        <div className="alert-banner error" role="alert" style={{ marginBottom: 18 }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{serverError}</span>
        </div>
      )}

      <form className="form-stack" onSubmit={handleSubmit} noValidate>
        <div className="form-row-2">
          <div className="form-field">
            <label className="form-label" htmlFor="med-name">
              Medicine name
            </label>
            <input
              id="med-name"
              name="name"
              type="text"
              placeholder="e.g., Vitamin D3"
              className={`form-input ${mergedErrors.name ? 'has-error' : ''}`}
              value={form.name}
              onChange={handleChange}
            />
            {mergedErrors.name && (
              <span className="form-error">{mergedErrors.name}</span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="med-dosage">
              Dosage
            </label>
            <input
              id="med-dosage"
              name="dosage"
              type="text"
              placeholder="e.g., 1000 IU or 1 tablet"
              className={`form-input ${mergedErrors.dosage ? 'has-error' : ''}`}
              value={form.dosage}
              onChange={handleChange}
            />
            {mergedErrors.dosage && (
              <span className="form-error">{mergedErrors.dosage}</span>
            )}
          </div>
        </div>

        <div className="form-row-2">
          <div className="form-field">
            <label className="form-label" htmlFor="med-date">
              Scheduled date
            </label>
            <input
              id="med-date"
              name="date"
              type="date"
              className={`form-input tabular ${mergedErrors.date ? 'has-error' : ''}`}
              value={form.date}
              onChange={handleChange}
            />
            {mergedErrors.date && (
              <span className="form-error">{mergedErrors.date}</span>
            )}
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="med-time">
              Scheduled time
            </label>
            <input
              id="med-time"
              name="time"
              type="time"
              className={`form-input tabular ${mergedErrors.time ? 'has-error' : ''}`}
              value={form.time}
              onChange={handleChange}
            />
            {mergedErrors.time && (
              <span className="form-error">{mergedErrors.time}</span>
            )}
          </div>
        </div>

        {showStatusField && (
          <div className="form-field">
            <label className="form-label" htmlFor="med-status">
              Completion status
            </label>
            <select
              id="med-status"
              name="status"
              className="form-select"
              value={form.status}
              onChange={handleChange}
            >
              <option value="Pending">Pending (use time-based reminder status)</option>
              <option value="Taken">Taken</option>
            </select>
          </div>
        )}

        <div className="form-field">
          <label className="form-label" htmlFor="med-notes">
            Notes
            <span className="form-label-optional">(optional)</span>
          </label>
          <textarea
            id="med-notes"
            name="notes"
            rows={3}
            placeholder="e.g., Take with a glass of water after breakfast"
            className={`form-textarea ${mergedErrors.notes ? 'has-error' : ''}`}
            value={form.notes}
            onChange={handleChange}
          />
          {mergedErrors.notes ? (
            <span className="form-error">{mergedErrors.notes}</span>
          ) : (
            <span className="form-hint">
              {form.notes.length}/500 characters
            </span>
          )}
        </div>

        <div className="form-actions">
          <Link to={cancelTo} className="btn btn-secondary">
            Cancel
          </Link>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isSubmitting}
          >
            <Save size={16} />
            {isSubmitting ? 'Saving...' : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
