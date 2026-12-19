import { Router } from 'express';
import {
  listBookings,
  getAvailability,
  createBooking,
  confirmBooking,
  cancelBooking,
} from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createBookingSchema } from '../validators/bookingValidator.js';

const router = Router();

router.get('/availability', getAvailability);
router.get('/', protect, authorize('customer', 'admin'), listBookings);
router.post('/', protect, authorize('customer', 'admin'), validate(createBookingSchema), createBooking);
router.patch('/:id/confirm', protect, authorize('admin'), confirmBooking);
router.patch('/:id/cancel', protect, authorize('customer', 'admin'), cancelBooking);

export default router;
