import mongoose from 'mongoose';

const medicineSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Medicine name is required.'],
      trim: true,
      minlength: [1, 'Medicine name cannot be empty.'],
      maxlength: [120, 'Medicine name cannot exceed 120 characters.'],
    },
    dosage: {
      type: String,
      required: [true, 'Dosage is required.'],
      trim: true,
      minlength: [1, 'Dosage cannot be empty.'],
      maxlength: [80, 'Dosage cannot exceed 80 characters.'],
    },
    date: {
      type: String,
      required: [true, 'Scheduled date is required.'],
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format.'],
    },
    time: {
      type: String,
      required: [true, 'Scheduled time is required.'],
      match: [/^([01]\d|2[0-3]):[0-5]\d$/, 'Time must be in HH:MM (24-hour) format.'],
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [500, 'Notes cannot exceed 500 characters.'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: ['Pending', 'Taken'],
        message: 'Status must be either Pending or Taken.',
      },
      default: 'Pending',
    },
    takenAt: {
      type: Date,
      default: null,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

medicineSchema.index({ user: 1, date: 1, time: 1 });

const Medicine = mongoose.model('Medicine', medicineSchema);

export default Medicine;
