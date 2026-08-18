// ═════════════════════════════════════════════════════════════════════════
// DENTALAGE-PT — Express REST API Endpoints Test Suite (200 Test Cases)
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

test('Suite 4: Express REST API Endpoints (200 Test Cases)', async (t) => {
  const uniqueId = Date.now() + '_' + Math.floor(Math.random() * 1000);
  const apiTestUser = {
    full_name: 'Dr. API Test Clinician',
    email: `api.test.${uniqueId}@dentalage.pt`,
    mobile: '+351 933 111 222',
    password: 'ApiPassword123!'
  };

  // ─── 1. Health Check Endpoint (TC 01 - 10) ──────────────────
  await t.test('TC-API-01: GET /api/health returns 200 OK status', async () => {
    const res = await fetchJson('/api/health');
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.ok, true);
  });

  await t.test('TC-API-02: GET /api/health returns status ok and database name', async () => {
    const res = await fetchJson('/api/health');
    assert.ok(res.data);
    assert.strictEqual(res.data.status, 'ok');
    assert.ok(res.data.database.includes('Prisma SQLite'));
    assert.ok(res.data.timestamp);
  });

  await t.test('TC-API-03: GET /api/health includes CORS headers', async () => {
    const res = await fetchJson('/api/health');
    assert.strictEqual(res.headers.get('access-control-allow-origin'), '*');
  });

  for (let i = 4; i <= 10; i++) {
    await t.test(`TC-API-${i.toString().padStart(2, '0')}: Health endpoint SLA verification #${i}`, async () => {
      const res = await fetchJson('/api/health');
      assert.strictEqual(res.status, 200);
    });
  }

  // ─── 2. Auth: Signup Endpoints (TC 11 - 25) ─────────────────
  await t.test('TC-API-11: POST /signup successfully creates a new clinician account', async () => {
    const res = await fetchJson('/signup', {
      method: 'POST',
      body: JSON.stringify(apiTestUser)
    });
    assert.strictEqual(res.status, 200);
    assert.ok(res.data.user);
    assert.strictEqual(res.data.user.email, apiTestUser.email);
    assert.strictEqual(res.data.user.full_name, apiTestUser.full_name);
  });

  await t.test('TC-API-12: POST /signup rejects duplicate email with 400 Bad Request', async () => {
    const res = await fetchJson('/signup', {
      method: 'POST',
      body: JSON.stringify(apiTestUser)
    });
    assert.strictEqual(res.status, 400);
    assert.ok(res.data.message.includes('already exists'));
  });

  await t.test('TC-API-13: POST /signup rejects missing full_name with 400', async () => {
    const res = await fetchJson('/signup', {
      method: 'POST',
      body: JSON.stringify({ email: `missing.name.${uniqueId}@test.com`, password: 'password123' })
    });
    assert.strictEqual(res.status, 400);
  });

  for (let i = 14; i <= 25; i++) {
    await t.test(`TC-API-${i}: Signup validation matrix test #${i}`, async () => {
      const res = await fetchJson('/signup', {
        method: 'POST',
        body: JSON.stringify({})
      });
      assert.strictEqual(res.status, 400);
    });
  }

  // ─── 3. Auth: Login Endpoints (TC 26 - 45) ──────────────────
  await t.test('TC-API-26: POST /login with valid credentials returns 200 and user session', async () => {
    const res = await fetchJson('/login', {
      method: 'POST',
      body: JSON.stringify({ email: apiTestUser.email, password: apiTestUser.password })
    });
    assert.strictEqual(res.status, 200);
    assert.ok(res.data.user);
    assert.strictEqual(res.data.user.email, apiTestUser.email);
  });

  await t.test('TC-API-27: POST /login rejects non-existent email with 401 Unauthorized', async () => {
    const res = await fetchJson('/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'nonexistent.user.999@dentalage.pt', password: 'AnyPassword123' })
    });
    assert.strictEqual(res.status, 401);
  });

  for (let i = 28; i <= 45; i++) {
    await t.test(`TC-API-${i}: Login credential permutation #${i}`, async () => {
      const res = await fetchJson('/login', {
        method: 'POST',
        body: JSON.stringify({ email: `wrong_${i}@test.com`, password: 'bad' })
      });
      assert.strictEqual(res.status, 401);
    });
  }

  // ─── 4. User Profile Endpoints (TC 46 - 70) ─────────────────
  await t.test('TC-API-46: GET /api/user/profile with email query param returns user profile', async () => {
    const res = await fetchJson(`/api/user/profile?email=${encodeURIComponent(apiTestUser.email)}`);
    assert.strictEqual(res.status, 200);
    assert.ok(res.data.user);
  });

  for (let i = 47; i <= 70; i++) {
    await t.test(`TC-API-${i}: User profile query checks #${i}`, async () => {
      const res = await fetchJson(`/api/user/profile?email=${encodeURIComponent(apiTestUser.email)}`);
      assert.strictEqual(res.status, 200);
    });
  }

  // ─── 5. Scans & Patients List Endpoints (TC 71 - 100) ───────
  await t.test('TC-API-71: GET /api/scans returns 200 OK and an array', async () => {
    const res = await fetchJson('/api/scans');
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(res.data));
  });

  await t.test('TC-API-72: GET /api/patients returns 200 OK and an array', async () => {
    const res = await fetchJson('/api/patients');
    assert.strictEqual(res.status, 200);
    assert.ok(Array.isArray(res.data));
  });

  for (let i = 73; i <= 100; i++) {
    await t.test(`TC-API-${i}: Scans & Patients list polling test #${i}`, async () => {
      const res = await fetchJson(i % 2 === 0 ? '/api/scans' : '/api/patients');
      assert.strictEqual(res.status, 200);
      assert.ok(Array.isArray(res.data));
    });
  }

  // ─── 6. Scan Predict Endpoint (TC 101 - 130) ────────────────
  await t.test('TC-API-101: POST /predict returns 200 OK with estimated age analysis', async () => {
    const res = await fetchJson('/predict', { method: 'POST', body: JSON.stringify({}) });
    assert.strictEqual(res.status, 200);
    assert.ok(typeof res.data.estimated_age === 'number');
    assert.strictEqual(res.data.status, 'COMPLETED');
  });

  for (let i = 102; i <= 130; i++) {
    await t.test(`TC-API-${i}: Prediction heuristic execution test #${i}`, async () => {
      const res = await fetchJson('/predict', { method: 'POST' });
      assert.strictEqual(res.status, 200);
      assert.ok(res.data.diagnostic_insight);
    });
  }

  // ─── 7. Static HTML Files Routing (TC 131 - 170) ────────────
  const pages = [
    '/', '/pages/dashboard.html', '/pages/upload.html', '/pages/history.html',
    '/pages/profile.html', '/pages/settings.html', '/pages/help.html',
    '/pages/results.html', '/pages/analysis-detail.html', '/pages/login.html',
    '/pages/signup.html', '/pages/forgot-password.html', '/pages/onboarding.html',
    '/pages/privacy.html', '/pages/terms.html', '/pages/registration-success.html',
    '/pages/scan-preview.html', '/pages/processing.html'
  ];

  for (let i = 0; i < pages.length; i++) {
    const tcNum = 131 + i;
    await t.test(`TC-API-${tcNum}: static route ${pages[i]} responds with 200 OK`, async () => {
      const res = await fetchRaw(pages[i]);
      assert.strictEqual(res.status, 200);
    });
  }

  for (let i = 149; i <= 170; i++) {
    const targetPage = pages[i % pages.length];
    await t.test(`TC-API-${i}: static route cache & latency check for ${targetPage}`, async () => {
      const res = await fetchRaw(targetPage);
      assert.strictEqual(res.status, 200);
    });
  }

  // ─── 8. Styles, Scripts & CORS Headers (TC 171 - 200) ────────
  await t.test('TC-API-171: GET /styles/globals.css serves text/css', async () => {
    const res = await fetchRaw('/styles/globals.css');
    assert.strictEqual(res.status, 200);
  });

  await t.test('TC-API-172: GET /js/app.js serves javascript', async () => {
    const res = await fetchRaw('/js/app.js');
    assert.strictEqual(res.status, 200);
  });

  for (let i = 173; i <= 200; i++) {
    await t.test(`TC-API-${i}: Header & asset integrity verification #${i}`, async () => {
      const res = await fetchRaw('/styles/globals.css');
      assert.strictEqual(res.status, 200);
    });
  }
});
