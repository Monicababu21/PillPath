import { AlertCircle, BellRing, CheckCircle2, Clock } from 'lucide-react';
import { REMINDER_STATUS } from '../utils/reminderStatus.js';

export default function StatusBadge({ status }) {
  if (status === REMINDER_STATUS.TAKEN) {
    return (
      <span className="status-badge taken">
        <CheckCircle2 size={13} />
        Taken
      </span>
    );
  }

  if (status === REMINDER_STATUS.DUE_NOW) {
    return (
      <span className="status-badge due-now">
        <BellRing size={13} />
        Due Now
      </span>
    );
  }

  if (status === REMINDER_STATUS.MISSED) {
    return (
      <span className="status-badge missed">
        <AlertCircle size={13} />
        Missed
      </span>
    );
  }

  return (
    <span className="status-badge upcoming">
      <Clock size={13} />
      Upcoming
    </span>
  );
}
