import { z } from 'zod';
import { DEFAULT_BAYS, DEFAULT_SLOTS } from '../utils/slotUtils.js';

export const createBookingSchema = z.object({
  serviceId: z.string().min(1, 'Service ID is required'),
  customerName: z.string().trim().min(2, 'Name is required'),
  customerEmail: z.string().trim().email('Valid email is required'),
  vehicleInfo: z.string().trim().min(3, 'Vehicle model & plate is required'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'),
  timeSlot: z.enum(DEFAULT_SLOTS, { message: 'Invalid time slot selected' }),
  bay: z.enum(DEFAULT_BAYS, { message: 'Please select Bay 1, Bay 2, Bay 3, or Bay 4' }),
  notes: z.string().trim().max(500).optional().default(''),
});
