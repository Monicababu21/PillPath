import { useState } from 'react';
import { ArrowLeft } from '../components/Icons.jsx';
import { Link, useNavigate } from 'react-router-dom';
import { medicineApi } from '../api/client.js';
import MedicineForm from '../components/MedicineForm.jsx';
import { toLocalDateString, toLocalTimeString } from '../utils/reminderStatus.js';

export default function AddMedicinePage() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const now = new Date();
  const initialValues = {
    name: '',
    dosage: '',
    date: toLocalDateString(now),
    time: toLocalTimeString(now),
    notes: '',
  };

  async function handleSubmit(payload) {
    setIsSubmitting(true);
    setServerError('');
    setServerFieldErrors({});
    try {
      await medicineApi.create(payload);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message || 'Could not add medicine.');
      setServerFieldErrors(err.errors || {});
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="form-page-container">
      <div style={{ marginBottom: 14 }}>
        <Link to="/dashboard" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} />
          Back to Dashboard
        </Link>
      </div>

      <header className="page-header">
        <div>
          <div className="page-date-kicker">New Schedule Entry</div>
          <h1 className="page-title">Add Medicine</h1>
          <p className="page-subtitle">
            Schedule a medicine dose with date, time, and personal routine notes.
          </p>
        </div>
      </header>

      <MedicineForm
        initialValues={initialValues}
        onSubmit={handleSubmit}
        submitLabel="Add to Schedule"
        isSubmitting={isSubmitting}
        serverError={serverError}
        serverFieldErrors={serverFieldErrors}
        showSamplePresets
      />
    </div>
  );
}
