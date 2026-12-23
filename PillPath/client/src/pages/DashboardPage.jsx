import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BellRing,
  CheckCircle2,
  Clock,
  Pill,
  Plus,
  Search,
  Sparkles,
} from '../components/Icons.jsx';
import { Link } from 'react-router-dom';
import { medicineApi } from '../api/client.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import MedicineCard from '../components/MedicineCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import {
  formatDisplayTime,
  formatFullDateHeader,
  getReminderStatus,
  getTimeOfDayGreeting,
  REMINDER_STATUS,
  sortMedicinesChronologically,
  toLocalDateString,
} from '../utils/reminderStatus.js';

const FILTER_OPTIONS = [
  { id: 'ALL', label: 'All Today' },
  { id: REMINDER_STATUS.DUE_NOW, label: 'Due Now' },
  { id: REMINDER_STATUS.UPCOMING, label: 'Upcoming' },
  { id: REMINDER_STATUS.MISSED, label: 'Missed' },
  { id: REMINDER_STATUS.TAKEN, label: 'Taken' },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [now, setNow] = useState(() => new Date());
  const [medicines, setMedicines] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [busyId, setBusyId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSeedingSample, setIsSeedingSample] = useState(false);

  const todayDate = toLocalDateString(now);

  // Refresh reminder statuses every minute
  useEffect(() => {
    const intervalId = setInterval(() => {
      setNow(new Date());
    }, 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);

  const loadTodayMedicines = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await medicineApi.getAll({ date: todayDate });
      setMedicines(sortMedicinesChronologically(data.medicines || []));
    } catch (err) {
      setError(err.message || 'Failed to load today’s medication schedule.');
    } finally {
      setIsLoading(false);
    }
  }, [todayDate]);

  useEffect(() => {
    loadTodayMedicines();
  }, [loadTodayMedicines]);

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

  async function handleAddSampleSchedule() {
    setIsSeedingSample(true);
    setError('');
    const current = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    const dueTime = `${pad(current.getHours())}:${pad(current.getMinutes())}`;

    const futureDate = new Date(current.getTime() + 90 * 60000);
    const futureTime =
      toLocalDateString(futureDate) === todayDate
        ? `${pad(futureDate.getHours())}:${pad(futureDate.getMinutes())}`
        : '23:30';

    const pastDate = new Date(current.getTime() - 90 * 60000);
    const pastTime =
      toLocalDateString(pastDate) === todayDate
        ? `${pad(pastDate.getHours())}:${pad(pastDate.getMinutes())}`
        : '07:30';

    const samples = [
      {
        name: 'Vitamin D3',
        dosage: '1000 IU',
        date: todayDate,
        time: pastTime,
        notes: 'Sample morning supplement with breakfast',
      },
      {
        name: 'Omega-3 Fish Oil',
        dosage: '1000 mg',
        date: todayDate,
        time: dueTime,
        notes: 'Sample midday dose with water',
      },
      {
        name: 'Magnesium Glycinate',
        dosage: '200 mg',
        date: todayDate,
        time: futureTime,
        notes: 'Sample evening supplement',
      },
    ];

    try {
      const results = await Promise.all(samples.map((item) => medicineApi.create(item)));
      const created = results.map((res) => res.medicine);
      setMedicines((prev) => sortMedicinesChronologically([...prev, ...created]));
    } catch (err) {
      setError(err.message || 'Could not create sample schedule.');
    } finally {
      setIsSeedingSample(false);
    }
  }

  const summary = useMemo(() => {
    const total = medicines.length;
    const taken = medicines.filter(
      (item) => getReminderStatus(item, now) === REMINDER_STATUS.TAKEN
    ).length;
    const pending = total - taken;
    const completionPct = total === 0 ? 0 : Math.round((taken / total) * 100);
    return { total, taken, pending, completionPct };
  }, [medicines, now]);

  const filteredMedicines = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return medicines.filter((item) => {
      const status = getReminderStatus(item, now);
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

  const grouped = useMemo(() => {
    const dueNow = [];
    const upcoming = [];
    const missed = [];
    const taken = [];

    for (const item of filteredMedicines) {
      const status = getReminderStatus(item, now);
      if (status === REMINDER_STATUS.DUE_NOW) dueNow.push(item);
      else if (status === REMINDER_STATUS.UPCOMING) upcoming.push(item);
      else if (status === REMINDER_STATUS.MISSED) missed.push(item);
      else taken.push(item);
    }

    return { dueNow, upcoming, missed, taken };
  }, [filteredMedicines, now]);

  const firstName = user?.name?.trim().split(/\s+/)[0] || 'there';

  return (
    <div>
      <header className="page-header">
        <div>
          <div className="page-date-kicker">{formatFullDateHeader(now)}</div>
          <h1 className="page-title">
            {getTimeOfDayGreeting(now)}, {firstName}
          </h1>
          <p className="page-subtitle">
            Your daily medication routine and live reminder status at a glance.
          </p>
        </div>

        <Link to="/medicines/new" className="btn btn-primary">
          <Plus size={17} />
          Quick Add Medicine
        </Link>
      </header>

      {error && (
        <div className="alert-banner error" role="alert" style={{ marginBottom: 20 }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Metrics Summary */}
      <section className="metrics-grid" aria-label="Today summary metrics">
        <div className="card metric-card">
          <span className="metric-label">Today&apos;s Medicines</span>
          <span className="metric-value tabular">{summary.total}</span>
          <span className="metric-sub">Scheduled for today</span>
        </div>

        <div className="card metric-card">
          <span className="metric-label">Taken</span>
          <span className="metric-value forest tabular">{summary.taken}</span>
          <span className="metric-sub">Logged as completed</span>
        </div>

        <div className="card metric-card">
          <span className="metric-label">Pending</span>
          <span className="metric-value tabular">{summary.pending}</span>
          <span className="metric-sub">Remaining today</span>
        </div>

        <div className="card metric-card">
          <span className="metric-label">Daily Completion</span>
          <span className="metric-value forest tabular">{summary.completionPct}%</span>
          <span className="metric-sub">
            {summary.total === 0
              ? 'No doses scheduled yet'
              : `${summary.taken} of ${summary.total} doses taken`}
          </span>
        </div>
      </section>

      {/* Daily Completion Bar */}
      <section className="card completion-card" aria-label="Daily adherence progress">
        <div className="completion-top">
          <span className="completion-title">Today&apos;s Routine Completion</span>
          <span className="completion-pct tabular">{summary.completionPct}%</span>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={summary.completionPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="progress-fill"
            style={{ width: `${summary.completionPct}%` }}
          />
        </div>
      </section>

      {/* Search & Status Filters */}
      <section className="filter-toolbar" aria-label="Search and filter today's medicines">
        <div className="search-box">
          <Search size={16} className="search-box-icon" />
          <input
            type="search"
            className="form-input"
            placeholder="Search by medicine, dosage, or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search today's medicines"
          />
        </div>

        <div className="filter-pills" role="group" aria-label="Filter by status">
          {FILTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`filter-pill ${statusFilter === opt.id ? 'active' : ''}`}
              onClick={() => setStatusFilter(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      {isLoading ? (
        <div className="card empty-state" role="status">
          <div className="spinner" />
          <p>Loading today&apos;s schedule...</p>
        </div>
      ) : medicines.length === 0 ? (
        <div className="card empty-state">
          <div className="empty-state-icon">
            <Pill size={22} />
          </div>
          <h3>No medicines scheduled for today</h3>
          <p>
            Add your first scheduled medicine for today, or load a sample routine to try out
            reminder labels and completion tracking.
          </p>
          <div className="empty-state-actions">
            <Link to="/medicines/new" className="btn btn-primary">
              <Plus size={16} />
              Add Medicine
            </Link>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleAddSampleSchedule}
              disabled={isSeedingSample}
            >
              <Sparkles size={16} />
              {isSeedingSample ? 'Adding Sample...' : 'Load Sample Schedule'}
            </button>
          </div>
        </div>
      ) : (
        <div className="dashboard-layout">
          <div className="sections-column">
            {/* Due Now Section */}
            {(statusFilter === 'ALL' || statusFilter === REMINDER_STATUS.DUE_NOW) && (
              <section aria-labelledby="due-now-heading">
                <div className="schedule-section-header">
                  <h2 id="due-now-heading" className="schedule-section-title">
                    <BellRing size={18} color="#b45309" />
                    Due Now
                    <span className="section-count-pill tabular">{grouped.dueNow.length}</span>
                  </h2>
                </div>
                {grouped.dueNow.length === 0 ? (
                  <div className="card" style={{ padding: '16px 18px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    No medicines are currently in their due window.
                  </div>
                ) : (
                  <div className="medicine-list">
                    {grouped.dueNow.map((med) => (
                      <MedicineCard
                        key={med.id}
                        medicine={med}
                        now={now}
                        busyId={busyId}
                        onMarkTaken={handleMarkTaken}
                        onTogglePending={handleTogglePending}
                        onRequestDelete={setDeleteTarget}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Upcoming Section */}
            {(statusFilter === 'ALL' || statusFilter === REMINDER_STATUS.UPCOMING) && (
              <section aria-labelledby="upcoming-heading">
                <div className="schedule-section-header">
                  <h2 id="upcoming-heading" className="schedule-section-title">
                    <Clock size={18} color="#2d6a4f" />
                    Upcoming
                    <span className="section-count-pill tabular">{grouped.upcoming.length}</span>
                  </h2>
                </div>
                {grouped.upcoming.length === 0 ? (
                  <div className="card" style={{ padding: '16px 18px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    No upcoming doses remaining for today.
                  </div>
                ) : (
                  <div className="medicine-list">
                    {grouped.upcoming.map((med) => (
                      <MedicineCard
                        key={med.id}
                        medicine={med}
                        now={now}
                        busyId={busyId}
                        onMarkTaken={handleMarkTaken}
                        onTogglePending={handleTogglePending}
                        onRequestDelete={setDeleteTarget}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Missed Section */}
            {(statusFilter === 'ALL' || statusFilter === REMINDER_STATUS.MISSED) && (
              <section aria-labelledby="missed-heading">
                <div className="schedule-section-header">
                  <h2 id="missed-heading" className="schedule-section-title">
                    <AlertCircle size={18} color="#9b2c2c" />
                    Missed
                    <span className="section-count-pill tabular">{grouped.missed.length}</span>
                  </h2>
                </div>
                {grouped.missed.length === 0 ? (
                  <div className="card" style={{ padding: '16px 18px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                    No missed doses today.
                  </div>
                ) : (
                  <div className="medicine-list">
                    {grouped.missed.map((med) => (
                      <MedicineCard
                        key={med.id}
                        medicine={med}
                        now={now}
                        busyId={busyId}
                        onMarkTaken={handleMarkTaken}
                        onTogglePending={handleTogglePending}
                        onRequestDelete={setDeleteTarget}
                      />
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* Taken Section */}
            {(statusFilter === 'ALL' || statusFilter === REMINDER_STATUS.TAKEN) &&
              grouped.taken.length > 0 && (
                <section aria-labelledby="taken-heading">
                  <div className="schedule-section-header">
                    <h2 id="taken-heading" className="schedule-section-title">
                      <CheckCircle2 size={18} color="#1b4332" />
                      Taken Today
                      <span className="section-count-pill tabular">{grouped.taken.length}</span>
                    </h2>
                  </div>
                  <div className="medicine-list">
                    {grouped.taken.map((med) => (
                      <MedicineCard
                        key={med.id}
                        medicine={med}
                        now={now}
                        busyId={busyId}
                        onMarkTaken={handleMarkTaken}
                        onTogglePending={handleTogglePending}
                        onRequestDelete={setDeleteTarget}
                      />
                    ))}
                  </div>
                </section>
              )}

            {filteredMedicines.length === 0 && (
              <div className="card empty-state">
                <h3>No matching medicines</h3>
                <p>Try clearing your search term or switching the status filter.</p>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setSearchQuery('');
                    setStatusFilter('ALL');
                  }}
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>

          {/* Daily Medication Timeline */}
          <aside className="card timeline-card" aria-labelledby="timeline-heading">
            <div className="timeline-card-header">
              <h2 id="timeline-heading">Today&apos;s Timeline</h2>
              <span className="form-hint tabular">{medicines.length} total</span>
            </div>

            <div className="timeline-list">
              {medicines.map((item) => {
                const status = getReminderStatus(item, now);
                const dotClass =
                  status === REMINDER_STATUS.TAKEN
                    ? 'taken'
                    : status === REMINDER_STATUS.DUE_NOW
                    ? 'due-now'
                    : status === REMINDER_STATUS.MISSED
                    ? 'missed'
                    : '';

                return (
                  <div key={item.id} className="timeline-item">
                    <span className={`timeline-dot ${dotClass}`} aria-hidden="true" />
                    <div className="timeline-time tabular">
                      {formatDisplayTime(item.time)}
                    </div>
                    <div className="timeline-row">
                      <div>
                        <div className="timeline-med-name">{item.name}</div>
                        <div className="timeline-med-dose">{item.dosage}</div>
                      </div>
                      <StatusBadge status={status} />
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Remove scheduled medicine?"
        message={
          deleteTarget
            ? `Are you sure you want to remove "${deleteTarget.name} (${deleteTarget.dosage})" from your routine? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Medicine"
        isBusy={isDeleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setDeleteTarget(null)}
      />
    </div>
  );
}
