import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import { createApp } from '../src/app.js';
import { connectDatabase } from '../src/config/db.js';

let server;
let baseUrl;
let tokenUserA;
let tokenUserB;
let createdMedicineId;

const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/pillpath_test';

before(async () => {
  process.env.JWT_SECRET = process.env.JWT_SECRET || 'test_jwt_secret_pillpath';
  process.env.NODE_ENV = 'test';

  await connectDatabase(TEST_DB_URI);
  await mongoose.connection.dropDatabase();

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}/api`;
      resolve();
    });
  });
});

after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  if (mongoose.connection.readyState === 1) {
    await mongoose.connection.dropDatabase();
    await mongoose.disconnect();
  }
});

async function apiRequest(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const response = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json();
  return { status: response.status, data };
}

describe('PillPath API Integration Tests', () => {
  it('returns healthy status on GET /api/health', async () => {
    const { status, data } = await apiRequest('/health');
    assert.equal(status, 200);
    assert.equal(data.status, 'ok');
  });

  it('rejects invalid registration input', async () => {
    const { status, data } = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        name: 'A',
        email: 'not-an-email',
        password: '123',
        confirmPassword: '456',
      },
    });
    assert.equal(status, 400);
    assert.ok(data.errors.name);
    assert.ok(data.errors.email);
    assert.ok(data.errors.password);
    assert.ok(data.errors.confirmPassword);
  });

  it('registers User A and User B without leaking password', async () => {
    const resA = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        name: 'Elena Vance',
        email: 'elena@pillpath.test',
        password: 'password123',
        confirmPassword: 'password123',
      },
    });
    assert.equal(resA.status, 201);
    assert.ok(resA.data.token);
    assert.equal(resA.data.user.email, 'elena@pillpath.test');
    assert.equal(resA.data.user.password, undefined);
    tokenUserA = resA.data.token;

    const dup = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        name: 'Elena Dup',
        email: 'elena@pillpath.test',
        password: 'password123',
      },
    });
    assert.equal(dup.status, 409);

    const resB = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        name: 'Marcus Reed',
        email: 'marcus@pillpath.test',
        password: 'password123',
        confirmPassword: 'password123',
      },
    });
    assert.equal(resB.status, 201);
    tokenUserB = resB.data.token;
  });

  it('authenticates login and rejects bad credentials', async () => {
    const bad = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: 'elena@pillpath.test', password: 'wrongpassword' },
    });
    assert.equal(bad.status, 401);

    const good = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: 'elena@pillpath.test', password: 'password123' },
    });
    assert.equal(good.status, 200);
    assert.ok(good.data.token);
  });

  it('protects /auth/me and /medicines routes', async () => {
    const noToken = await apiRequest('/auth/me');
    assert.equal(noToken.status, 401);

    const badToken = await apiRequest('/medicines', { token: 'invalid.jwt.token' });
    assert.equal(badToken.status, 401);

    const validMe = await apiRequest('/auth/me', { token: tokenUserA });
    assert.equal(validMe.status, 200);
    assert.equal(validMe.data.user.name, 'Elena Vance');
  });

  it('validates medicine payloads and creates medicine for User A', async () => {
    const invalidDate = await apiRequest('/medicines', {
      method: 'POST',
      token: tokenUserA,
      body: {
        name: 'Vitamin D3',
        dosage: '1000 IU',
        date: '2026-02-30',
        time: '25:99',
      },
    });
    assert.equal(invalidDate.status, 400);
    assert.ok(invalidDate.data.errors.date);
    assert.ok(invalidDate.data.errors.time);

    const created = await apiRequest('/medicines', {
      method: 'POST',
      token: tokenUserA,
      body: {
        name: 'Vitamin D3',
        dosage: '1000 IU',
        date: '2026-12-17',
        time: '08:30',
        notes: 'Take with morning breakfast',
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.data.medicine.name, 'Vitamin D3');
    assert.equal(created.data.medicine.status, 'Pending');
    createdMedicineId = created.data.medicine.id;
  });

  it('enforces strict user ownership on medicine operations', async () => {
    const listB = await apiRequest('/medicines', { token: tokenUserB });
    assert.equal(listB.status, 200);
    assert.equal(listB.data.medicines.length, 0);

    const getForbidden = await apiRequest(`/medicines/${createdMedicineId}`, {
      token: tokenUserB,
    });
    assert.equal(getForbidden.status, 403);

    const updateForbidden = await apiRequest(`/medicines/${createdMedicineId}`, {
      method: 'PUT',
      token: tokenUserB,
      body: { dosage: '5000 IU' },
    });
    assert.equal(updateForbidden.status, 403);

    const takeForbidden = await apiRequest(`/medicines/${createdMedicineId}/taken`, {
      method: 'PATCH',
      token: tokenUserB,
    });
    assert.equal(takeForbidden.status, 403);

    const deleteForbidden = await apiRequest(`/medicines/${createdMedicineId}`, {
      method: 'DELETE',
      token: tokenUserB,
    });
    assert.equal(deleteForbidden.status, 403);
  });

  it('supports User A getting, updating, marking taken, and deleting medicine', async () => {
    const listA = await apiRequest('/medicines?search=vitamin', { token: tokenUserA });
    assert.equal(listA.status, 200);
    assert.equal(listA.data.medicines.length, 1);

    const single = await apiRequest(`/medicines/${createdMedicineId}`, {
      token: tokenUserA,
    });
    assert.equal(single.status, 200);
    assert.equal(single.data.medicine.dosage, '1000 IU');

    const updated = await apiRequest(`/medicines/${createdMedicineId}`, {
      method: 'PUT',
      token: tokenUserA,
      body: { dosage: '2000 IU', notes: 'After breakfast with water' },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.medicine.dosage, '2000 IU');

    const taken = await apiRequest(`/medicines/${createdMedicineId}/taken`, {
      method: 'PATCH',
      token: tokenUserA,
    });
    assert.equal(taken.status, 200);
    assert.equal(taken.data.medicine.status, 'Taken');
    assert.ok(taken.data.medicine.takenAt);

    const invalidId = await apiRequest('/medicines/not-an-objectid', {
      token: tokenUserA,
    });
    assert.equal(invalidId.status, 400);

    const deleted = await apiRequest(`/medicines/${createdMedicineId}`, {
      method: 'DELETE',
      token: tokenUserA,
    });
    assert.equal(deleted.status, 200);

    const afterDelete = await apiRequest(`/medicines/${createdMedicineId}`, {
      token: tokenUserA,
    });
    assert.equal(afterDelete.status, 404);
  });
});
