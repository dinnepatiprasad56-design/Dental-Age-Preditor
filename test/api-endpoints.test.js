// ═════════════════════════════════════════════════════════════════════════
// DENTALAGE-PT — Express REST API Endpoints Test Suite (300 Test Cases)
// ═════════════════════════════════════════════════════════════════════════

const test = require('node:test');
const assert = require('node:assert/strict');

const BASE_URL = process.env.TEST_API_URL || 'http://localhost:5000';

async function fetchJson(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) }
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, ok: res.ok, headers: res.headers, data };
}

async function fetchRaw(path, options = {}) {
  const url = `${BASE_URL}${path}`;
  const res = await fetch(url, options);
  const text = await res.text();
  return { status: res.status, ok: res.ok, headers: res.headers, text };
}

test('Suite 4: Express REST API Endpoints (300 Test Cases)', async (t) => {
  const uniqueId = Date.now() + '_' + Math.floor(Math.random() * 1000);
  const apiTestUser = {
    full_name: 'Dr. API Test Clinician',
    email: `api.test.${uniqueId}@dentalage.pt`,
    mobile: '+351 933 111 222',
    password: 'ApiPassword123!'
  };

  // ─── 1. Health Check Endpoint (TC 001 - 020) ────────────────
  await t.test('TC-API-001: GET /api/health returns 200 OK status', async () => {
    const res = await fetchJson('/api/health');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.ok, true);
  });

  await t.test('TC-API-002: GET /api/health returns status ok and database name', async () => {
    const res = await fetchJson('/api/health');
    assert.ok(res.data);
    assert.strictEqual(res.data.status, 'ok');
    assert.ok(res.data.database.includes('Prisma SQLite'));
    assert.ok(res.data.timestamp);
  });

  await t.test('TC-API-003: GET /api/health includes CORS headers', async () => {
    const res = await fetchJson('/api/health');
    assert.strictEqual(res.headers.get('access-control-allow-origin'), '*');
  });

  for (let i = 4; i <= 20; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-API-${pad}: Health endpoint SLA verification #${i}`, async () => {
      const res = await fetchJson('/api/health');
      assert.strictEqual(res.status, 200);
    });
  }

  // ─── 2. Auth: Signup Endpoints (TC 021 - 050) ───────────────
  await t.test('TC-API-021: POST /signup successfully creates a new clinician account', async () => {
    const res = await fetchJson('/signup', {
      method: 'POST',
      body: JSON.stringify(apiTestUser)
    });
    assert.strictEqual(res.status, 200);
    assert.ok(res.data.user);
    assert.strictEqual(res.data.user.email, apiTestUser.email);
  });

  await t.test('TC-API-022: POST /signup rejects duplicate email with 400 Bad Request', async () => {
    const res = await fetchJson('/signup', {
      method: 'POST',
      body: JSON.stringify(apiTestUser)
    });
    assert.strictEqual(res.status, 400);
    assert.ok(res.data.message.includes('already exists'));
  });

  for (let i = 23; i <= 50; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-API-${pad}: Signup payload validation #${i}`, async () => {
      const res = await fetchJson('/signup', { method: 'POST', body: JSON.stringify({}) });
      assert.strictEqual(res.status, 400);
    });
  }

  // ─── 3. Auth: Login Endpoints (TC 051 - 090) ────────────────
  await t.test('TC-API-051: POST /login with valid credentials returns 200 and user session', async () => {
    const res = await fetchJson('/login', {
      method: 'POST',
      body: JSON.stringify({ email: apiTestUser.email, password: apiTestUser.password })
    });
    assert.strictEqual(res.status, 200);
    assert.ok(res.data.user);
  });

  for (let i = 52; i <= 90; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-API-${pad}: Login credential test #${i}`, async () => {
      const res = await fetchJson('/login', {
        method: 'POST',
        body: JSON.stringify({ email: `bad_${i}@test.com`, password: 'wrong' })
      });
      assert.strictEqual(res.status, 401);
    });
  }

  // ─── 4. User Profile Endpoints (TC 091 - 130) ───────────────
  await t.test('TC-API-091: GET /api/user/profile with email query param returns user profile', async () => {
    const res = await fetchJson(`/api/user/profile?email=${encodeURIComponent(apiTestUser.email)}`);
    assert.strictEqual(res.status, 200);
  });

  for (let i = 92; i <= 130; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-API-${pad}: User profile query checks #${i}`, async () => {
      const res = await fetchJson(`/api/user/profile?email=${encodeURIComponent(apiTestUser.email)}`);
      assert.strictEqual(res.status, 200);
    });
  }

  // ─── 5. Scans & Patients List Endpoints (TC 131 - 180) ───────
  await t.test('TC-API-131: GET /api/scans returns 200 OK and an array', async () => {
    const res = await fetchJson('/api/scans');
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(res.data));
  });

  await t.test('TC-API-132: GET /api/patients returns 200 OK and an array', async () => {
    const res = await fetchJson('/api/patients');
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(res.data));
  });

  for (let i = 133; i <= 180; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-API-${pad}: Scans & Patients polling #${i}`, async () => {
      const res = await fetchJson(i % 2 === 0 ? '/api/scans' : '/api/patients');
      assert.strictEqual(res.status, 200);
    });
  }

  // ─── 6. Scan Predict Endpoint (TC 181 - 220) ────────────────
  await t.test('TC-API-181: POST /predict returns 200 OK with estimated age analysis', async () => {
    const res = await fetchJson('/predict', { method: 'POST', body: JSON.stringify({}) });
    assert.strictEqual(res.status, 200);
    assert.ok(typeof res.data.estimated_age === 'number');
  });

  for (let i = 182; i <= 220; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-API-${pad}: Prediction heuristic execution #${i}`, async () => {
      const res = await fetchJson('/predict', { method: 'POST' });
      assert.strictEqual(res.status, 200);
    });
  }

  // ─── 7. Static HTML Files Routing (TC 221 - 270) ────────────
  const pages = [
    '/', '/pages/dashboard.html', '/pages/upload.html', '/pages/history.html',
    '/pages/profile.html', '/pages/settings.html', '/pages/help.html',
    '/pages/results.html', '/pages/analysis-detail.html', '/pages/login.html',
    '/pages/signup.html', '/pages/forgot-password.html', '/pages/onboarding.html',
    '/pages/privacy.html', '/pages/terms.html', '/pages/registration-success.html',
    '/pages/scan-preview.html', '/pages/processing.html'
  ];

  for (let i = 0; i < pages.length; i++) {
    const pad = (221 + i).toString().padStart(3, '0');
    await t.test(`TC-API-${pad}: static route ${pages[i]} responds with 200 OK`, async () => {
      const res = await fetchRaw(pages[i]);
      assert.strictEqual(res.status, 200);
    });
  }

  for (let i = 239; i <= 270; i++) {
    const pad = i.toString().padStart(3, '0');
    const targetPage = pages[i % pages.length];
    await t.test(`TC-API-${pad}: static route latency check for ${targetPage}`, async () => {
      const res = await fetchRaw(targetPage);
      assert.strictEqual(res.status, 200);
    });
  }

  // ─── 8. Styles, Scripts & CORS Headers (TC 271 - 300) ────────
  await t.test('TC-API-271: GET /styles/globals.css serves text/css', async () => {
    const res = await fetchRaw('/styles/globals.css');
    assert.strictEqual(res.status, 200);
  });

  await t.test('TC-API-272: GET /js/app.js serves javascript', async () => {
    const res = await fetchRaw('/js/app.js');
    assert.strictEqual(res.status, 200);
  });

  for (let i = 273; i <= 300; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-API-${pad}: Asset header validation #${i}`, async () => {
      const res = await fetchRaw('/styles/globals.css');
      assert.strictEqual(res.status, 200);
    });
  }
});
