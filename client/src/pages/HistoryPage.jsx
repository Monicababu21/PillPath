import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, History, Search } from '../components/Icons.jsx';
import { Link } from 'react-router-dom';
import { medicineApi } from '../api/client.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import MedicineCard from '../components/MedicineCard.jsx';
import {
  formatDisplayDate,
  getReminderStatus,
  REMINDER_STATUS,
  sortMedicinesChronologically,
} from '../utils/reminderStatus.js';

const HISTORY_STATUS_FILTERS = [
  { id: 'ALL', label: 'All History' },
  { id: REMINDER_STATUS.TAKEN, label: 'Taken' },
  { id: REMINDER_STATUS.MISSED, label: 'Missed' },
];

export default function HistoryPage() {
  const [now, setNow] = useState(() => new Date());
  const [medicines, setMedicines] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const intervalId = setInterval(() => setNow(new Date()), 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const params = { sort: 'desc' };
      if (fromDate) params.from = fromDate;
      if (toDate) params.to = toDate;

      const data = await medicineApi.getAll(params);
      setMedicines(sortMedicinesChronologically(data.medicines || [], 'desc'));
    } catch (err) {
      setError(err.message || 'Unable to load medication history.');
    } finally {
      setIsLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function handleMarkTaken(id) {
    setBusyId(id);
    setError('');
    try {
      const data = await medicineApi.markTaken(id);
      setMedicines((prev) =>
        prev.map((item) => (item.id === id ? data.medicine : item))
      );
    } catch (err) {
      setError(err.message || 'Could not mark medicine as taken.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleTogglePending(id) {
    setBusyId(id);
    setError('');
    try {
      const data = await medicineApi.update(id, { status: 'Pending' });
      setMedicines((prev) =>
        prev.map((item) => (item.id === id ? data.medicine : item))
      );
    } catch (err) {
      setError(err.message || 'Could not update medicine status.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setError('');
    try {
      await medicineApi.remove(deleteTarget.id);
      setMedicines((prev) => prev.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      setError(err.message || 'Could not delete medicine.');
    } finally {
      setIsDeleting(false);
    }
  }

  const historyItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return medicines.filter((item) => {
      const status = getReminderStatus(item, now);
      if (status !== REMINDER_STATUS.TAKEN && status !== REMINDER_STATUS.MISSED) {
        return false;
      }
      if (statusFilter !== 'ALL' && status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.dosage.toLowerCase().includes(q) ||
        (item.notes || '').toLowerCase().includes(q)
      );
    });
  }, [medicines, now, searchQuery, statusFilter]);

  const groupedByDate = useMemo(() => {
    const groups = new Map();
    for (const item of historyItems) {
      if (!groups.has(item.date)) {
        groups.set(item.date, []);
      }
      groups.get(item.date).push(item);
    }
    return Array.from(groups.entries());
  }, [historyItems]);

  const counts = useMemo(() => {
    let taken = 0;
    let missed = 0;
    for (const item of medicines) {
      const s = getReminderStatus(item, now);
      if (s === REMINDER_STATUS.TAKEN) taken += 1;
      else if (s === REMINDER_STATUS.MISSED) missed += 1;
    }
    return { taken, missed, total: taken + missed };
  }, [medicines, now]);

  return (
    <div>
      <header className="page-header">
        <div>
          <div className="page-date-kicker">Completion Log</div>
          <h1 className="page-title">Medication History</h1>
          <p className="page-subtitle">
            Review previously scheduled doses with Taken and Missed statuses.
          </p>
        </div>

        <div className="filter-pills" role="group" aria-label="Filter history status">
          {HISTORY_STATUS_FILTERS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`filter-pill ${statusFilter === opt.id ? 'active' : ''}`}
              onClick={() => setStatusFilter(opt.id)}
            >
              {opt.label}
              {opt.id === 'ALL' && ` (${counts.total})`}
              {opt.id === REMINDER_STATUS.TAKEN && ` (${counts.taken})`}
              {opt.id === REMINDER_STATUS.MISSED && ` (${counts.missed})`}
            </button>
          ))}
        </div>
      </header>

      {error && (
        <div className="alert-banner error" role="alert" style={{ marginBottom: 20 }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      <section className="card history-filters-card" aria-label="History date and search filters">
        <div className="history-filters-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="history-search">
              Search medicines
            </label>
            <div className="search-box" style={{ maxWidth: 'none' }}>
              <Search size={16} className="search-box-icon" />
              <input
                id="history-search"
                type="search"
                className="form-input"
                placeholder="Name, dosage, or notes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="history-from">
              From date
            </label>
            <input
              id="history-from"
              type="date"
              className="form-input tabular"
              value={fromDate}
              max={toDate || undefined}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="history-to">
              To date
            </label>
            <input
              id="history-to"
              type="date"
              className="form-input tabular"
              value={toDate}
              min={fromDate || undefined}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setFromDate('');
              setToDate('');
              setSearchQuery('');
              setStatusFilter('ALL');
            }}
          >
            Clear filters
          </button>
        </div>
      </section>

      {isLoading ? (
        <div className="card empty-state" role="status">
          <div className="spinner" />
          <p>Loading medication history...</p>
        </div>
      ) : groupedByDate.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">
            <History size={22} />
          </div>
          <h3>No completed or missed records found</h3>
          <p>
            {fromDate || toDate || searchQuery || statusFilter !== 'ALL'
              ? 'No medication history entries match your selected filters.'
              : 'Completed and past scheduled doses will appear here automatically.'}
          </p>
          <Link to="/medicines/new" className="btn btn-primary btn-sm">
            Schedule a Medicine
          </Link>
        </div>
      ) : (
        groupedByDate.map(([dateStr, items]) => (
          <section key={dateStr} className="history-date-group">
            <h2 className="history-date-heading">
              <span>{formatDisplayDate(dateStr, { weekday: 'long', month: 'long' })}</span>
              <span className="section-count-pill tabular">
                {items.length} {items.length === 1 ? 'dose' : 'doses'}
              </span>
            </h2>
            <div className="medicine-list">
              {items.map((med) => (
                <MedicineCard
                  key={med.id}
                  medicine={med}
                  now={now}
                  busyId={busyId}
                  onMarkTaken={handleMarkTaken}
                  onTogglePending={handleTogglePending}
                  onRequestDelete={setDeleteTarget}
                  showDate
                />
              ))}
            </div>
          </section>
        ))
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete history entry?"
        message={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.name}" from ${formatDisplayDate(
                deleteTarget.date
              )}?`
            : ''
        }
        confirmLabel="Delete"
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
      />
    </div>
  );
}
