import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft } from '../components/Icons.jsx';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { medicineApi } from '../api/client.js';
import MedicineForm from '../components/MedicineForm.jsx';

export default function EditMedicinePage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [medicine, setMedicine] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [serverError, setServerError] = useState('');
  const [serverFieldErrors, setServerFieldErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function fetchMedicine() {
      setIsLoading(true);
      setLoadError('');
      try {
        const data = await medicineApi.getById(id);
        if (!cancelled) {
          setMedicine(data.medicine);
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err.message || 'Unable to load medicine details.');
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    fetchMedicine();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleSubmit(payload) {
    setIsSubmitting(true);
    setServerError('');
    setServerFieldErrors({});
    try {
      await medicineApi.update(id, payload);
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message || 'Could not save changes.');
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
          <div className="page-date-kicker">Update Routine</div>
          <h1 className="page-title">Edit Medicine</h1>
          <p className="page-subtitle">
            Adjust scheduled time, dosage, notes, or completion status.
          </p>
        </div>
      </header>

      {isLoading ? (
        <div className="card empty-state" role="status">
          <div className="spinner" />
          <p>Loading medicine entry...</p>
        </div>
      ) : loadError ? (
        <div className="card empty-state">
          <AlertCircle size={28} color="#9b2c2c" />
          <h3>Could not open medicine entry</h3>
          <p>{loadError}</p>
          <Link to="/dashboard" className="btn btn-primary btn-sm">
            Return to Dashboard
          </Link>
        </div>
      ) : (
        <MedicineForm
          initialValues={{
            name: medicine.name,
            dosage: medicine.dosage,
            date: medicine.date,
            time: medicine.time,
            notes: medicine.notes || '',
            status: medicine.status || 'Pending',
          }}
          onSubmit={handleSubmit}
          submitLabel="Save Changes"
          isSubmitting={isSubmitting}
          serverError={serverError}
          serverFieldErrors={serverFieldErrors}
          showStatusField
        />
      )}
    </div>
  );
}
