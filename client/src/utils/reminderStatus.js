export const REMINDER_STATUS = {
  TAKEN: 'TAKEN',
  DUE_NOW: 'DUE NOW',
  UPCOMING: 'UPCOMING',
  MISSED: 'MISSED',
};

// Active window (in minutes) after the scheduled minute during which an untaken dose is "DUE NOW"
export const DUE_WINDOW_MINUTES = 15;

export function toLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toLocalTimeString(date = new Date()) {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function parseLocalDateTime(dateStr, timeStr = '00:00') {
  const [year, month, day] = (dateStr || '').split('-').map(Number);
  const [hours, minutes] = (timeStr || '00:00').split(':').map(Number);
  if (!year || !month || !day || Number.isNaN(hours) || Number.isNaN(minutes)) {
    return null;
  }
  return new Date(year, month - 1, day, hours, minutes, 0, 0);
}

/**
 * Compute reminder status by comparing scheduled local date/time against current time.
 * - TAKEN: marked Taken by user
 * - UPCOMING: scheduled for a future time
 * - DUE NOW: scheduled time has arrived (within active 15-minute window) and not Taken
 * - MISSED: scheduled time has passed beyond the due window and not Taken
 */
export function getReminderStatus(medicine, now = new Date()) {
  if (!medicine) return REMINDER_STATUS.UPCOMING;
  if (medicine.status === 'Taken') {
    return REMINDER_STATUS.TAKEN;
  }

  const scheduled = parseLocalDateTime(medicine.date, medicine.time);
  if (!scheduled) return REMINDER_STATUS.UPCOMING;

  const diffMs = now.getTime() - scheduled.getTime();
  if (diffMs < 0) {
    return REMINDER_STATUS.UPCOMING;
  }
  if (diffMs <= DUE_WINDOW_MINUTES * 60 * 1000) {
    return REMINDER_STATUS.DUE_NOW;
  }
  return REMINDER_STATUS.MISSED;
}

export function formatDisplayDate(dateStr, options = {}) {
  const parsed = parseLocalDateTime(dateStr, '12:00');
  if (!parsed) return dateStr;
  return parsed.toLocaleDateString(undefined, {
    weekday: options.weekday || 'short',
    month: options.month || 'short',
    day: 'numeric',
    year: options.year || 'numeric',
  });
}

export function formatFullDateHeader(date = new Date()) {
  return date.toLocaleDateString(undefined, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDisplayTime(timeStr) {
  if (!timeStr || !timeStr.includes(':')) return timeStr;
  const [h, m] = timeStr.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function formatRelativeScheduleNote(medicine, now = new Date()) {
  const status = getReminderStatus(medicine, now);
  if (status === REMINDER_STATUS.TAKEN) {
    if (medicine.takenAt) {
      const takenDate = new Date(medicine.takenAt);
      return `Completed at ${takenDate.toLocaleTimeString(undefined, {
        hour: 'numeric',
        minute: '2-digit',
      })}`;
    }
    return 'Marked as taken';
  }

  const scheduled = parseLocalDateTime(medicine.date, medicine.time);
  if (!scheduled) return '';

  const diffMinutes = Math.round((scheduled.getTime() - now.getTime()) / 60000);

  if (status === REMINDER_STATUS.DUE_NOW) {
    if (Math.abs(diffMinutes) <= 1) return 'Scheduled for right now';
    return `Due (${Math.abs(diffMinutes)}m into window)`;
  }

  if (status === REMINDER_STATUS.UPCOMING) {
    if (diffMinutes < 60) return `In ${diffMinutes} min`;
    const hours = Math.floor(diffMinutes / 60);
    const mins = diffMinutes % 60;
    if (hours < 24) {
      return mins > 0 ? `In ${hours}h ${mins}m` : `In ${hours}h`;
    }
    const days = Math.round(hours / 24);
    return days === 1 ? 'Tomorrow' : `In ${days} days`;
  }

  const overdueMinutes = Math.abs(diffMinutes);
  if (overdueMinutes < 60) return `${overdueMinutes}m past scheduled time`;
  const overdueHours = Math.floor(overdueMinutes / 60);
  if (overdueHours < 24) return `${overdueHours}h past scheduled time`;
  const overdueDays = Math.floor(overdueHours / 24);
  return overdueDays === 1 ? '1 day overdue' : `${overdueDays} days overdue`;
}

export function getTimeOfDayGreeting(now = new Date()) {
  const hour = now.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function sortMedicinesChronologically(medicines, direction = 'asc') {
  return [...medicines].sort((a, b) => {
    const cmpDate = a.date.localeCompare(b.date);
    if (cmpDate !== 0) return direction === 'asc' ? cmpDate : -cmpDate;
    const cmpTime = a.time.localeCompare(b.time);
    return direction === 'asc' ? cmpTime : -cmpTime;
  });
}
