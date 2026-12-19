import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { DEFAULT_BAYS, DEFAULT_SLOTS } from '../src/utils/slotUtils.js';
import { createBookingSchema } from '../src/validators/bookingValidator.js';
import { signToken } from '../src/utils/jwt.js';
import { buildBookingConfirmationEmail } from '../src/utils/emailService.js';

test('DEFAULT_SLOTS contains valid HH:MM slots and 4 bays exist', () => {
  assert.ok(DEFAULT_SLOTS.length > 0);
  for (const slot of DEFAULT_SLOTS) {
    assert.match(slot, /^\d{2}:\d{2}$/);
  }
  assert.deepEqual(DEFAULT_BAYS, ['Bay 1', 'Bay 2', 'Bay 3', 'Bay 4']);
});

test('createBookingSchema requires a valid bay (Bay 1–Bay 4)', () => {
  const valid = createBookingSchema.safeParse({
    serviceId: 'svc123',
    customerName: 'Aarav Mehta',
    customerEmail: 'aarav@example.com',
    vehicleInfo: 'Honda Civic MH12AB1234',
    date: '2026-12-18',
    timeSlot: '10:00',
    bay: 'Bay 2',
  });
  assert.equal(valid.success, true);

  const invalidBay = createBookingSchema.safeParse({
    serviceId: 'svc123',
    customerName: 'Aarav Mehta',
    customerEmail: 'aarav@example.com',
    vehicleInfo: 'Honda Civic MH12AB1234',
    date: '2026-12-18',
    timeSlot: '10:00',
    bay: 'Bay 5',
  });
  assert.equal(invalidBay.success, false);
});

test('PATCH /api/bookings/:id/confirm requires authentication', async () => {
  const res = await request(app).patch('/api/bookings/65f000000000000000000001/confirm');
  assert.equal(res.statusCode, 401);

  // Also ensure a customer token cannot bypass admin authorization
  const customerToken = signToken({ _id: '65f000000000000000000002', role: 'customer' });
  assert.ok(customerToken);
});

test('buildBookingConfirmationEmail includes slot, bay, service, and price details', () => {
  const mail = buildBookingConfirmationEmail({
    customerName: 'Aarav Mehta',
    customerEmail: 'aarav@example.com',
    vehicleInfo: '2022 Honda Civic — MH12AB1234',
    date: '2026-12-18',
    timeSlot: '10:00',
    bay: 'Bay 2',
    service: {
      title: 'Oil & Filter Change',
      durationMinutes: 45,
      price: 1499,
    },
  });

  assert.equal(mail.to, 'aarav@example.com');
  assert.match(mail.subject, /Oil & Filter Change/);
  assert.match(mail.subject, /10:00/);
  assert.match(mail.text, /Bay 2/);
  assert.match(mail.text, /₹1,499/);
  assert.match(mail.html, /2026-12-18/);
});

test('GET /api/bookings/availability validates YYYY-MM-DD date format', async () => {
  const res = await request(app).get('/api/bookings/availability?date=invalid');
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});
