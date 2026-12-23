import mongoose from 'mongoose';
import Medicine from '../models/Medicine.js';
import { isValidCalendarDate, validateMedicineInput } from '../utils/validators.js';

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function findOwnedMedicineOrRespond(id, userId, res) {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ message: 'Invalid medicine ID format.' });
    return null;
  }

  const medicine = await Medicine.findById(id);
  if (!medicine) {
    res.status(404).json({ message: 'Medicine entry not found.' });
    return null;
  }

  if (medicine.user.toString() !== userId.toString()) {
    res.status(403).json({
      message: 'You do not have permission to access this medicine entry.',
    });
    return null;
  }

  return medicine;
}

export async function createMedicine(req, res, next) {
  try {
    const { isValid, errors, sanitized } = validateMedicineInput(req.body, { partial: false });
    if (!isValid) {
      return res.status(400).json({
        message: 'Please correct the highlighted medicine fields.',
        errors,
      });
    }

    const medicine = await Medicine.create({
      ...sanitized,
      status: sanitized.status || 'Pending',
      takenAt: sanitized.status === 'Taken' ? new Date() : null,
      user: req.user._id,
    });

    return res.status(201).json({
      message: 'Medicine scheduled successfully.',
      medicine: medicine.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function getMedicines(req, res, next) {
  try {
    const filter = { user: req.user._id };
    const { date, from, to, status, search, sort } = req.query;

    if (date) {
      if (!isValidCalendarDate(date)) {
        return res.status(400).json({ message: 'Invalid date filter. Use YYYY-MM-DD.' });
      }
      filter.date = date;
    } else if (from || to) {
      filter.date = {};
      if (from) {
        if (!isValidCalendarDate(from)) {
          return res.status(400).json({ message: 'Invalid "from" date. Use YYYY-MM-DD.' });
        }
        filter.date.$gte = from;
      }
      if (to) {
        if (!isValidCalendarDate(to)) {
          return res.status(400).json({ message: 'Invalid "to" date. Use YYYY-MM-DD.' });
        }
        filter.date.$lte = to;
      }
    }

    if (status === 'Pending' || status === 'Taken') {
      filter.status = status;
    }

    if (typeof search === 'string' && search.trim()) {
      const pattern = new RegExp(escapeRegExp(search.trim()), 'i');
      filter.$or = [{ name: pattern }, { dosage: pattern }, { notes: pattern }];
    }

    const sortOrder = sort === 'desc' ? { date: -1, time: -1 } : { date: 1, time: 1 };
    const medicines = await Medicine.find(filter).sort(sortOrder);

    return res.status(200).json({
      medicines: medicines.map((item) => item.toJSON()),
    });
  } catch (err) {
    next(err);
  }
}

export async function getMedicineById(req, res, next) {
  try {
    const medicine = await findOwnedMedicineOrRespond(req.params.id, req.user._id, res);
    if (!medicine) return;

    return res.status(200).json({
      medicine: medicine.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function updateMedicine(req, res, next) {
  try {
    const medicine = await findOwnedMedicineOrRespond(req.params.id, req.user._id, res);
    if (!medicine) return;

    const { isValid, errors, sanitized } = validateMedicineInput(req.body, { partial: true });
    if (!isValid) {
      return res.status(400).json({
        message: 'Please correct the highlighted medicine fields.',
        errors,
      });
    }

    if (Object.keys(sanitized).length === 0) {
      return res.status(400).json({
        message: 'Please provide at least one field to update.',
      });
    }

    if (sanitized.name !== undefined) medicine.name = sanitized.name;
    if (sanitized.dosage !== undefined) medicine.dosage = sanitized.dosage;
    if (sanitized.date !== undefined) medicine.date = sanitized.date;
    if (sanitized.time !== undefined) medicine.time = sanitized.time;
    if (sanitized.notes !== undefined) medicine.notes = sanitized.notes;

    if (sanitized.status !== undefined) {
      if (sanitized.status === 'Taken' && medicine.status !== 'Taken') {
        medicine.takenAt = new Date();
      } else if (sanitized.status === 'Pending') {
        medicine.takenAt = null;
      }
      medicine.status = sanitized.status;
    }

    await medicine.save();

    return res.status(200).json({
      message: 'Medicine updated successfully.',
      medicine: medicine.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}

export async function deleteMedicine(req, res, next) {
  try {
    const medicine = await findOwnedMedicineOrRespond(req.params.id, req.user._id, res);
    if (!medicine) return;

    await medicine.deleteOne();

    return res.status(200).json({
      message: 'Medicine deleted successfully.',
      id: medicine._id.toString(),
    });
  } catch (err) {
    next(err);
  }
}

export async function markMedicineTaken(req, res, next) {
  try {
    const medicine = await findOwnedMedicineOrRespond(req.params.id, req.user._id, res);
    if (!medicine) return;

    medicine.status = 'Taken';
    medicine.takenAt = medicine.takenAt || new Date();
    await medicine.save();

    return res.status(200).json({
      message: 'Medicine marked as Taken.',
      medicine: medicine.toJSON(),
    });
  } catch (err) {
    next(err);
  }
}
