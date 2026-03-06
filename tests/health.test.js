import { test, mock } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

// Resuelve rutas absolutas para que mock.module intercepte correctamente
const dbPath = fileURLToPath(new URL('../src/config/db.js', import.meta.url));
const userPath = fileURLToPath(new URL('../src/models/User.js', import.meta.url));

// Función mutable para controlar el comportamiento del mock
let dbShouldFail = false;

const mockAuthenticate = mock.fn(async () => {
  if (dbShouldFail) throw new Error('Connection refused');
});

// Mockear sequelize ANTES de importar app
mock.module(dbPath, {
  defaultExport: {
    authenticate: mockAuthenticate,
    define: mock.fn(() => ({})),
    sync: mock.fn(async () => {}),
  },
});

// Mockear User para evitar que sequelize.define() se ejecute con la instancia real
mock.module(userPath, {
  defaultExport: {},
});

const { default: app } = await import('../src/app.js');
const { default: supertest } = await import('supertest');

const request = supertest(app);

test('GET /api/health → 200 cuando la DB está conectada', async () => {
  dbShouldFail = false;
  mockAuthenticate.mock.resetCalls();

  const res = await request.get('/api/health');

  assert.equal(res.status, 200);
  assert.deepEqual(res.body, { status: 'ok', db: 'connected' });
  assert.equal(mockAuthenticate.mock.calls.length, 1);
});

test('GET /api/health → 500 cuando la DB falla', async () => {
  dbShouldFail = true;
  mockAuthenticate.mock.resetCalls();

  const res = await request.get('/api/health');

  assert.equal(res.status, 500);
  assert.equal(res.body.status, 'error');
  assert.ok(res.body.message);

  dbShouldFail = false;
});
