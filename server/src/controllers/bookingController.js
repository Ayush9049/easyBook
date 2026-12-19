import Booking from '../models/Booking.js';
import Service from '../models/Service.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { DEFAULT_BAYS, DEFAULT_SLOTS } from '../utils/slotUtils.js';
import { sendBookingConfirmationEmail } from '../utils/emailService.js';

const ACTIVE_BOOKING_STATUSES = ['pending', 'confirmed'];

export const listBookings = asyncHandler(async (req, res) => {
  const filter = {};

  if (req.user.role === 'customer') {
    filter.user = req.user.id;
  } else if (req.query.email) {
    filter.customerEmail = req.query.email.toLowerCase();
  }

  if (req.query.status) {
    filter.status = req.query.status;
  }

  const bookings = await Booking.find(filter)
    .populate('service', 'title category durationMinutes price')
    .sort({ createdAt: -1, date: 1, timeSlot: 1, bay: 1 });

  res.json({ success: true, data: bookings });
});

export const getAvailability = asyncHandler(async (req, res) => {
  const { date } = req.query;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(String(date))) {
    throw new ApiError(400, 'date query parameter is required in YYYY-MM-DD format');
  }

  const activeBookings = await Booking.find({
    date,
    status: { $in: ACTIVE_BOOKING_STATUSES },
  }).select('timeSlot bay -_id');

  const baysBySlot = new Map();
  for (const slot of DEFAULT_SLOTS) {
    baysBySlot.set(slot, []);
  }
  for (const item of activeBookings) {
    const list = baysBySlot.get(item.timeSlot);
    if (list && item.bay && !list.includes(item.bay)) {
      list.push(item.bay);
    }
  }

  const slotDetails = DEFAULT_SLOTS.map((timeSlot) => {
    const bookedBays = baysBySlot.get(timeSlot) || [];
    const availableBays = DEFAULT_BAYS.filter((bay) => !bookedBays.includes(bay));
    return {
      timeSlot,
      bookedBays,
      availableBays,
      openCount: availableBays.length,
      totalBays: DEFAULT_BAYS.length,
      isFull: availableBays.length === 0,
    };
  });

  const bookedSlots = slotDetails.filter((s) => s.isFull).map((s) => s.timeSlot);
  const availableSlots = slotDetails.filter((s) => !s.isFull).map((s) => s.timeSlot);

  res.json({
    success: true,
    data: {
      allSlots: DEFAULT_SLOTS,
      bays: DEFAULT_BAYS,
      bookedSlots,
      availableSlots,
      slotDetails,
    },
  });
});

export const createBooking = asyncHandler(async (req, res) => {
  const { serviceId, customerName, customerEmail, vehicleInfo, date, timeSlot, bay, notes } =
    req.body;

  const service = await Service.findById(serviceId);
  if (!service || !service.isActive) {
    throw new ApiError(404, 'Selected service is not available');
  }

  const existingBayBooking = await Booking.findOne({
    date,
    timeSlot,
    bay,
    status: { $in: ACTIVE_BOOKING_STATUSES },
  });
  if (existingBayBooking) {
    throw new ApiError(409, `${bay} is already reserved at ${timeSlot} on ${date}.`);
  }

  const activeCount = await Booking.countDocuments({
    date,
    timeSlot,
    status: { $in: ACTIVE_BOOKING_STATUSES },
  });
  if (activeCount >= DEFAULT_BAYS.length) {
    throw new ApiError(409, `All ${DEFAULT_BAYS.length} bays are booked for ${timeSlot}.`);
  }

  const booking = await Booking.create({
    user: req.user.id,
    service: serviceId,
    customerName,
    customerEmail,
    vehicleInfo,
    date,
    timeSlot,
    bay,
    notes,
    status: 'pending',
  });

  res.status(201).json({ success: true, data: booking });
});

export const confirmBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id).populate(
    'service',
    'title category durationMinutes price'
  );
  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  if (booking.status === 'cancelled') {
    throw new ApiError(400, 'Cancelled bookings cannot be confirmed.');
  }

  booking.status = 'confirmed';
  await booking.save();

  let emailSent = false;
  let emailPreviewUrl;
  try {
    const emailResult = await sendBookingConfirmationEmail(booking);
    emailSent = Boolean(emailResult?.sent);
    emailPreviewUrl = emailResult?.previewUrl;
  } catch (err) {
    console.error('Failed to send confirmation email:', err.message);
  }

  res.json({
    success: true,
    data: booking,
    emailSent,
    ...(emailPreviewUrl ? { emailPreviewUrl } : {}),
  });
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await Booking.findById(req.params.id);
  if (!booking) {
    throw new ApiError(404, 'Booking not found');
  }

  const isOwner = Boolean(booking.user && booking.user.toString() === req.user.id);
  if (req.user.role !== 'admin' && !isOwner) {
    throw new ApiError(403, 'Forbidden: you can only cancel your own bookings.');
  }

  if (booking.status === 'cancelled') {
    throw new ApiError(400, 'Booking is already cancelled.');
  }

  booking.status = 'cancelled';
  await booking.save();

  res.json({ success: true, data: booking });
});
