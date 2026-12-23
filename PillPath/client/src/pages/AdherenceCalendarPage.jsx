import { useCallback, useEffect, useMemo, useState } from 'react';
import { AlertCircle, ChevronLeft, ChevronRight, Plus } from '../components/Icons.jsx';
import { Link } from 'react-router-dom';
import { medicineApi } from '../api/client.js';
import MedicineCard from '../components/MedicineCard.jsx';
import {
  formatDisplayDate,
  getReminderStatus,
  REMINDER_STATUS,
  sortMedicinesChronologically,
  toLocalDateString,
} from '../utils/reminderStatus.js';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function buildMonthGrid(year, monthIndex) {
  const firstDayOfMonth = new Date(year, monthIndex, 1);
  const startWeekday = firstDayOfMonth.getDay();
  const gridStart = new Date(year, monthIndex, 1 - startWeekday);

  const cells = [];
  for (let i = 0; i < 42; i += 1) {
    const d = new Date(
      gridStart.getFullYear(),
      gridStart.getMonth(),
      gridStart.getDate() + i
    );
    cells.push({
      dateStr: toLocalDateString(d),
      dayNumber: d.getDate(),
      isCurrentMonth: d.getMonth() === monthIndex,
    });
  }
  return cells;
}

export default function AdherenceCalendarPage() {
  const [now, setNow] = useState(() => new Date());
  const todayStr = toLocalDateString(now);

  const [cursorDate, setCursorDate] = useState(() => new Date(now.getFullYear(), now.getMonth(), 1));
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [medicines, setMedicines] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    const intervalId = setInterval(() => setNow(new Date()), 60 * 1000);
    return () => clearInterval(intervalId);
  }, []);

  const year = cursorDate.getFullYear();
  const monthIndex = cursorDate.getMonth();

  const calendarCells = useMemo(() => buildMonthGrid(year, monthIndex), [year, monthIndex]);
  const rangeStart = calendarCells[0].dateStr;
  const rangeEnd = calendarCells[calendarCells.length - 1].dateStr;

  const loadCalendarMedicines = useCallback(async () => {
    setIsLoading(true);
    setError('');
    try {
      const data = await medicineApi.getAll({ from: rangeStart, to: rangeEnd });
      setMedicines(sortMedicinesChronologically(data.medicines || []));
    } catch (err) {
      setError(err.message || 'Unable to load adherence calendar.');
    } finally {
      setIsLoading(false);
    }
  }, [rangeStart, rangeEnd]);

  useEffect(() => {
    loadCalendarMedicines();
  }, [loadCalendarMedicines]);

  const byDate = useMemo(() => {
    const map = new Map();
    for (const item of medicines) {
      if (!map.has(item.date)) {
        map.set(item.date, []);
      }
      map.get(item.date).push(item);
    }
    return map;
  }, [medicines]);

  const monthStats = useMemo(() => {
    const prefix = `${year}-${String(monthIndex + 1).padStart(2, '0')}-`;
    const inMonth = medicines.filter((m) => m.date.startsWith(prefix));
    const taken = inMonth.filter(
      (m) => getReminderStatus(m, now) === REMINDER_STATUS.TAKEN
    ).length;
    const missed = inMonth.filter(
      (m) => getReminderStatus(m, now) === REMINDER_STATUS.MISSED
    ).length;
    const pct = inMonth.length === 0 ? 0 : Math.round((taken / inMonth.length) * 100);
    return { total: inMonth.length, taken, missed, pct };
  }, [medicines, year, monthIndex, now]);

  const selectedDayMedicines = byDate.get(selectedDate) || [];

  async function handleMarkTaken(id) {
    setBusyId(id);
    setError('');
    try {
      const data = await medicineApi.markTaken(id);
      setMedicines((prev) =>
        prev.map((item) => (item.id === id ? data.medicine : item))
      );
    } catch (err) {
      setError(err.message || 'Could not update medicine status.');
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

  function changeMonth(delta) {
    setCursorDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  }

  const monthTitle = cursorDate.toLocaleDateString(undefined, {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div>
      <header className="page-header">
        <div>
          <div className="page-date-kicker">Monthly Overview</div>
          <h1 className="page-title">Adherence Calendar</h1>
          <p className="page-subtitle">
            Track daily medication completion across the month and inspect any date.
          </p>
        </div>

        <Link to="/medicines/new" className="btn btn-primary">
          <Plus size={16} />
          Add Medicine
        </Link>
      </header>

      {error && (
        <div className="alert-banner error" role="alert" style={{ marginBottom: 20 }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </div>
      )}

      {/* Monthly Summary Metrics */}
      <section className="metrics-grid" aria-label="Monthly adherence summary">
        <div className="card metric-card">
          <span className="metric-label">Scheduled This Month</span>
          <span className="metric-value tabular">{monthStats.total}</span>
          <span className="metric-sub">{monthTitle}</span>
        </div>
        <div className="card metric-card">
          <span className="metric-label">Doses Taken</span>
          <span className="metric-value forest tabular">{monthStats.taken}</span>
          <span className="metric-sub">Completed on record</span>
        </div>
        <div className="card metric-card">
          <span className="metric-label">Missed Doses</span>
          <span className="metric-value tabular">{monthStats.missed}</span>
          <span className="metric-sub">Past scheduled window</span>
        </div>
        <div className="card metric-card">
          <span className="metric-label">Monthly Adherence</span>
          <span className="metric-value forest tabular">{monthStats.pct}%</span>
          <span className="metric-sub">Taken vs. total scheduled</span>
        </div>
      </section>

      <div className="calendar-layout">
        <section className="card calendar-card" aria-label="Monthly adherence grid">
          <div className="calendar-header">
            <h2 className="calendar-month-title">{monthTitle}</h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setCursorDate(new Date(now.getFullYear(), now.getMonth(), 1));
                  setSelectedDate(todayStr);
                }}
              >
                Today
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
              >
                <ChevronLeft size={17} />
              </button>
              <button
                type="button"
                className="icon-btn"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>

          <div className="calendar-weekdays">
            {WEEKDAYS.map((day) => (
              <div key={day} className="calendar-weekday">
                {day}
              </div>
            ))}
          </div>

          {isLoading ? (
            <div className="empty-state" role="status">
              <div className="spinner" />
              <p>Loading calendar data...</p>
            </div>
          ) : (
            <div className="calendar-grid">
              {calendarCells.map((cell) => {
                const items = byDate.get(cell.dateStr) || [];
                const total = items.length;
                const taken = items.filter(
                  (m) => getReminderStatus(m, now) === REMINDER_STATUS.TAKEN
                ).length;
                const missed = items.filter(
                  (m) => getReminderStatus(m, now) === REMINDER_STATUS.MISSED
                ).length;

                let indicatorType = '';
                if (total > 0) {
                  if (taken === total) indicatorType = 'complete';
                  else if (taken > 0) indicatorType = 'partial';
                  else if (missed > 0) indicatorType = 'missed';
                  else indicatorType = 'scheduled';
                }

                const ratioPct = total > 0 ? Math.round((taken / total) * 100) : 0;

                return (
                  <button
                    key={cell.dateStr}
                    type="button"
                    onClick={() => setSelectedDate(cell.dateStr)}
                    className={`calendar-day ${!cell.isCurrentMonth ? 'is-outside' : ''} ${
                      cell.dateStr === todayStr ? 'is-today' : ''
                    } ${cell.dateStr === selectedDate ? 'is-selected' : ''}`}
                    aria-label={`${formatDisplayDate(cell.dateStr)}: ${taken} of ${total} taken`}
                  >
                    <div className="calendar-day-top">
                      <span className="calendar-day-num tabular">{cell.dayNumber}</span>
                      {indicatorType && (
                        <span className={`calendar-day-dot ${indicatorType}`} />
                      )}
                    </div>

                    {total > 0 && (
                      <div className="calendar-day-bar-wrap">
                        <span className="calendar-day-ratio tabular">
                          {taken}/{total}
                        </span>
                        <div className="calendar-day-bar">
                          <div
                            className={`calendar-day-bar-fill ${
                              indicatorType === 'partial'
                                ? 'partial'
                                : indicatorType === 'missed'
                                ? 'missed'
                                : ''
                            }`}
                            style={{ width: `${indicatorType === 'missed' ? 100 : ratioPct}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <div className="calendar-legend" aria-label="Calendar legend">
            <span className="legend-item">
              <span className="calendar-day-dot complete" /> All doses taken
            </span>
            <span className="legend-item">
              <span className="calendar-day-dot partial" /> Partially completed
            </span>
            <span className="legend-item">
              <span className="calendar-day-dot missed" /> Missed
            </span>
            <span className="legend-item">
              <span className="calendar-day-dot scheduled" /> Scheduled upcoming
            </span>
          </div>
        </section>

        {/* Selected Date Detail */}
        <aside className="card day-detail-card" aria-label="Selected day details">
          <div className="day-detail-header">
            <div className="page-date-kicker">Selected Date</div>
            <h2 style={{ fontSize: '1.35rem' }}>
              {formatDisplayDate(selectedDate, { weekday: 'long', month: 'long' })}
            </h2>
          </div>

          {selectedDayMedicines.length === 0 ? (
            <div className="empty-state" style={{ padding: '24px 12px' }}>
              <p>No medicines scheduled on this date.</p>
              <Link to="/medicines/new" className="btn btn-secondary btn-sm">
                <Plus size={15} />
                Schedule Dose
              </Link>
            </div>
          ) : (
            <div className="medicine-list">
              {selectedDayMedicines.map((med) => (
                <MedicineCard
                  key={med.id}
                  medicine={med}
                  now={now}
                  busyId={busyId}
                  onMarkTaken={handleMarkTaken}
                  onTogglePending={handleTogglePending}
                />
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
