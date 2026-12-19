import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { createServiceSchema } from '../src/validators/serviceValidator.js';

test('createServiceSchema validates and coerces valid vehicle service payloads', () => {
  const parsed = createServiceSchema.parse({
    title: 'Engine Coolant Flush',
    category: 'Maintenance',
    durationMinutes: '45',
    price: '65',
  });

  assert.equal(parsed.title, 'Engine Coolant Flush');
  assert.equal(parsed.durationMinutes, 45);
  assert.equal(parsed.price, 65);
  assert.equal(parsed.isActive, true);

  const multiHour = createServiceSchema.parse({
    title: 'Full Engine Overhaul',
    durationMinutes: 720,
    price: 8500,
  });
  assert.equal(multiHour.durationMinutes, 720);
});

test('POST /api/services requires authentication', async () => {
  const res = await request(app)
    .post('/api/services')
    .send({ title: 'Wheel Alignment', durationMinutes: 60, price: 80 });
  assert.equal(res.statusCode, 401);
});
