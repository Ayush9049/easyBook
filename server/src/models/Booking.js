import mongoose from 'mongoose';
import { DEFAULT_BAYS } from '../utils/slotUtils.js';

const bookingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Service',
      required: true,
    },
    customerName: { type: String, required: true, trim: true },
    customerEmail: { type: String, required: true, trim: true, lowercase: true },
    vehicleInfo: { type: String, required: true, trim: true },
    date: { type: String, required: true }, // YYYY-MM-DD
    timeSlot: { type: String, required: true }, // e.g., "09:00"
    bay: {
      type: String,
      enum: DEFAULT_BAYS,
      required: true,
    },
    notes: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true }
);

// Prevent double-booking the same active bay (pending or confirmed) on the same date and time slot
bookingSchema.index(
  { date: 1, timeSlot: 1, bay: 1 },
  {
    unique: true,
    partialFilterExpression: { status: { $in: ['pending', 'confirmed'] } },
  }
);

export default mongoose.model('Booking', bookingSchema);
