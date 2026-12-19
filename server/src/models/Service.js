import mongoose from 'mongoose';

const serviceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    category: {
      type: String,
      enum: ['Maintenance', 'Brakes & Tires', 'Diagnostics'],
      default: 'Maintenance',
    },
    description: { type: String, trim: true, default: '' },
    durationMinutes: { type: Number, required: true, min: 15, default: 30 },
    price: { type: Number, required: true, min: 0, default: 0 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model('Service', serviceSchema);
