const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * Check whether a YYYY-MM-DD string represents an actual calendar date.
 * Rejects invalid dates like 2026-02-30.
 */
export function isValidCalendarDate(dateStr) {
  if (typeof dateStr !== 'string' || !DATE_REGEX.test(dateStr)) {
    return false;
  }
  const [year, month, day] = dateStr.split('-').map(Number);
  const parsed = new Date(year, month - 1, day);
  return (
    parsed.getFullYear() === year &&
    parsed.getMonth() === month - 1 &&
    parsed.getDate() === day
  );
}

export function isValidTime(timeStr) {
  return typeof timeStr === 'string' && TIME_REGEX.test(timeStr);
}

export function validateRegisterInput(body = {}) {
  const errors = {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const confirmPassword =
    typeof body.confirmPassword === 'string' ? body.confirmPassword : undefined;

  if (!name) {
    errors.name = 'Name is required.';
  } else if (name.length < 2 || name.length > 80) {
    errors.name = 'Name must be between 2 and 80 characters.';
  }

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  } else if (password.length < 6) {
    errors.password = 'Password must be at least 6 characters.';
  } else if (password.length > 128) {
    errors.password = 'Password cannot exceed 128 characters.';
  }

  if (confirmPassword !== undefined && password !== confirmPassword) {
    errors.confirmPassword = 'Passwords do not match.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: { name, email, password },
  };
}

export function validateLoginInput(body = {}) {
  const errors = {};
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!email) {
    errors.email = 'Email address is required.';
  } else if (!EMAIL_REGEX.test(email)) {
    errors.email = 'Please provide a valid email address.';
  }

  if (!password) {
    errors.password = 'Password is required.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized: { email, password },
  };
}

export function validateMedicineInput(body = {}, { partial = false } = {}) {
  const errors = {};
  const sanitized = {};

  if (!partial || body.name !== undefined) {
    const name = typeof body.name === 'string' ? body.name.trim() : '';
    if (!name) {
      errors.name = 'Medicine name is required.';
    } else if (name.length > 120) {
      errors.name = 'Medicine name cannot exceed 120 characters.';
    } else {
      sanitized.name = name;
    }
  }

  if (!partial || body.dosage !== undefined) {
    const dosage = typeof body.dosage === 'string' ? body.dosage.trim() : '';
    if (!dosage) {
      errors.dosage = 'Dosage is required.';
    } else if (dosage.length > 80) {
      errors.dosage = 'Dosage cannot exceed 80 characters.';
    } else {
      sanitized.dosage = dosage;
    }
  }

  if (!partial || body.date !== undefined) {
    const date = typeof body.date === 'string' ? body.date.trim() : '';
    if (!date) {
      errors.date = 'Scheduled date is required.';
    } else if (!isValidCalendarDate(date)) {
      errors.date = 'Please provide a valid date in YYYY-MM-DD format.';
    } else {
      sanitized.date = date;
    }
  }

  if (!partial || body.time !== undefined) {
    const time = typeof body.time === 'string' ? body.time.trim() : '';
    if (!time) {
      errors.time = 'Scheduled time is required.';
    } else if (!isValidTime(time)) {
      errors.time = 'Please provide a valid time in HH:MM (24-hour) format.';
    } else {
      sanitized.time = time;
    }
  }

  if (body.notes !== undefined) {
    if (typeof body.notes !== 'string') {
      errors.notes = 'Notes must be text.';
    } else {
      const notes = body.notes.trim();
      if (notes.length > 500) {
        errors.notes = 'Notes cannot exceed 500 characters.';
      } else {
        sanitized.notes = notes;
      }
    }
  } else if (!partial) {
    sanitized.notes = '';
  }

  if (body.status !== undefined) {
    if (body.status !== 'Pending' && body.status !== 'Taken') {
      errors.status = 'Status must be Pending or Taken.';
    } else {
      sanitized.status = body.status;
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}
