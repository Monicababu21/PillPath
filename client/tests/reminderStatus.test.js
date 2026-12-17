import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  getReminderStatus,
  REMINDER_STATUS,
  toLocalDateString,
  formatDisplayTime,
} from '../src/utils/reminderStatus.js';

describe('Reminder Status Logic', () => {
  it('returns TAKEN whenever medicine status is Taken regardless of time', () => {
    const now = new Date(2026, 11, 17, 19, 30, 0);
    const pastTaken = { date: '2026-12-10', time: '08:00', status: 'Taken' };
    const futureTaken = { date: '2026-12-20', time: '08:00', status: 'Taken' };

    assert.equal(getReminderStatus(pastTaken, now), REMINDER_STATUS.TAKEN);
    assert.equal(getReminderStatus(futureTaken, now), REMINDER_STATUS.TAKEN);
  });

  it('returns UPCOMING when scheduled date/time is in the future', () => {
    const now = new Date(2026, 11, 17, 19, 30, 0);
    const medLaterToday = { date: '2026-12-17', time: '19:31', status: 'Pending' };
    const medTomorrow = { date: '2026-12-18', time: '08:00', status: 'Pending' };

    assert.equal(getReminderStatus(medLaterToday, now), REMINDER_STATUS.UPCOMING);
    assert.equal(getReminderStatus(medTomorrow, now), REMINDER_STATUS.UPCOMING);
  });

  it('returns DUE NOW when scheduled time has arrived within the active window', () => {
    const now = new Date(2026, 11, 17, 19, 30, 0);
    const medExactMinute = { date: '2026-12-17', time: '19:30', status: 'Pending' };
    const medWithinWindow = { date: '2026-12-17', time: '19:15', status: 'Pending' };

    assert.equal(getReminderStatus(medExactMinute, now), REMINDER_STATUS.DUE_NOW);
    assert.equal(getReminderStatus(medWithinWindow, now), REMINDER_STATUS.DUE_NOW);
  });

  it('returns MISSED when scheduled time has passed beyond the due window', () => {
    const now = new Date(2026, 11, 17, 19, 30, 0);
    const medEarlierToday = { date: '2026-12-17', time: '19:14', status: 'Pending' };
    const medYesterday = { date: '2026-12-16', time: '22:00', status: 'Pending' };

    assert.equal(getReminderStatus(medEarlierToday, now), REMINDER_STATUS.MISSED);
    assert.equal(getReminderStatus(medYesterday, now), REMINDER_STATUS.MISSED);
  });

  it('formats local date strings and 12-hour times accurately', () => {
    const d = new Date(2026, 11, 17, 9, 5, 0);
    assert.equal(toLocalDateString(d), '2026-12-17');
    assert.equal(formatDisplayTime('00:05'), '12:05 AM');
    assert.equal(formatDisplayTime('13:45'), '1:45 PM');
  });
});
