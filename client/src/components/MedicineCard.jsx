import { Calendar, Check, Clock, Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge.jsx';
import {
  formatDisplayDate,
  formatDisplayTime,
  formatRelativeScheduleNote,
  getReminderStatus,
  REMINDER_STATUS,
} from '../utils/reminderStatus.js';

export default function MedicineCard({
  medicine,
  now,
  onMarkTaken,
  onTogglePending,
  onRequestDelete,
  busyId,
  showDate = false,
}) {
  const status = getReminderStatus(medicine, now);
  const isBusy = busyId === medicine.id;

  const stateClass =
    status === REMINDER_STATUS.DUE_NOW
      ? 'is-due'
      : status === REMINDER_STATUS.MISSED
      ? 'is-missed'
      : status === REMINDER_STATUS.TAKEN
      ? 'is-taken'
      : '';

  return (
    <article className={`card medicine-card ${stateClass}`}>
      <div className="medicine-card-main">
        <div className="medicine-card-top">
          <span className="medicine-name">{medicine.name}</span>
          <span className="medicine-dosage">{medicine.dosage}</span>
          <StatusBadge status={status} />
        </div>

        <div className="medicine-meta">
          <span className="medicine-meta-item tabular">
            <Clock size={14} />
            {formatDisplayTime(medicine.time)}
          </span>
          {showDate && (
            <span className="medicine-meta-item tabular">
              <Calendar size={14} />
              {formatDisplayDate(medicine.date)}
            </span>
          )}
          <span className="medicine-meta-item">
            {formatRelativeScheduleNote(medicine, now)}
          </span>
        </div>

        {medicine.notes && <p className="medicine-notes">{medicine.notes}</p>}
      </div>

      <div className="medicine-card-actions">
        {status !== REMINDER_STATUS.TAKEN ? (
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onMarkTaken(medicine.id)}
            disabled={isBusy}
          >
            <Check size={15} />
            {isBusy ? 'Saving...' : 'Mark Taken'}
          </button>
        ) : (
          onTogglePending && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onTogglePending(medicine.id)}
              disabled={isBusy}
              title="Revert back to pending"
            >
              <RotateCcw size={14} />
              Undo
            </button>
          )
        )}

        <Link
          to={`/medicines/${medicine.id}/edit`}
          className="icon-btn"
          aria-label={`Edit ${medicine.name}`}
          title="Edit medicine"
        >
          <Pencil size={15} />
        </Link>

        {onRequestDelete && (
          <button
            type="button"
            className="icon-btn danger"
            onClick={() => onRequestDelete(medicine)}
            disabled={isBusy}
            aria-label={`Delete ${medicine.name}`}
            title="Delete medicine"
          >
            <Trash2 size={15} />
          </button>
        )}
      </div>
    </article>
  );
}
