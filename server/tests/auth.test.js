import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';
import { signToken, verifyToken } from '../src/utils/jwt.js';
import { authorize } from '../src/middleware/auth.js';
import { ApiError } from '../src/utils/ApiError.js';
import errorHandler from '../src/middleware/errorHandler.js';

test('signToken embeds user id and role in JWT payload', () => {
  const adminToken = signToken({ _id: '65f000000000000000000001', role: 'admin' });
  const decodedAdmin = verifyToken(adminToken);
  assert.equal(decodedAdmin.id, '65f000000000000000000001');
  assert.equal(decodedAdmin.role, 'admin');

  const customerToken = signToken({ _id: '65f000000000000000000002', role: 'customer' });
  const decodedCustomer = verifyToken(customerToken);
  assert.equal(decodedCustomer.id, '65f000000000000000000002');
  assert.equal(decodedCustomer.role, 'customer');
});

test('authorize middleware enforces RBAC roles', () => {
  const adminOnly = authorize('admin');

  let errForCustomer = null;
  adminOnly({ user: { id: '1', role: 'customer' } }, {}, (err) => {
    errForCustomer = err;
  });
  assert.ok(errForCustomer);
  assert.equal(errForCustomer.statusCode, 403);

  let errForAdmin = 'unset';
  adminOnly({ user: { id: '2', role: 'admin' } }, {}, (err) => {
    errForAdmin = err;
  });
  assert.equal(errForAdmin, undefined);
});

test('protected routes reject unauthenticated requests with 401', async () => {
  const meRes = await request(app).get('/api/auth/me');
  assert.equal(meRes.statusCode, 401);

  const createServiceRes = await request(app)
    .post('/api/services')
    .send({ title: 'Test Service', durationMinutes: 30, price: 20 });
  assert.equal(createServiceRes.statusCode, 401);

  const bookingsRes = await request(app).get('/api/bookings');
  assert.equal(bookingsRes.statusCode, 401);
});

test('POST /api/auth/login validates required email and password', async () => {
  const res = await request(app)
    .post('/api/auth/login')
    .send({ email: 'not-an-email', password: '' });
  assert.equal(res.statusCode, 400);
  assert.equal(res.body.success, false);
});

test('errorHandler preserves custom error code like USER_NOT_FOUND', () => {
  const err = new ApiError(404, 'Account not found', 'USER_NOT_FOUND');
  let status = null;
  let body = null;
  const res = {
    status(code) {
      status = code;
      return this;
    },
    json(payload) {
      body = payload;
    },
  };
  errorHandler(err, {}, res, () => {});
  assert.equal(status, 404);
  assert.equal(body.code, 'USER_NOT_FOUND');
  assert.equal(body.message, 'Account not found');
});
