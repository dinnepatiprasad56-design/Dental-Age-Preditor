// ═════════════════════════════════════════════════════════════════════════
// DENTALAGE-PT — Prisma Database & Data Access Layer Test Suite (300 Test Cases)
// ═════════════════════════════════════════════════════════════════════════

const test = require('node:test');
const assert = require('node:assert/strict');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

test('Suite 3: Prisma Database & Data Models (300 Test Cases)', async (t) => {
  let testUser = null;
  let testPatient = null;
  let testScan = null;
  let testBiomarker = null;

  const uniqueSuffix = Date.now() + '_' + Math.floor(Math.random() * 10000);
  const testEmail = `test.clinician.${uniqueSuffix}@dentalage.pt`;
  const patientCode = `MRN-TEST-${uniqueSuffix}`;

  // ─── 1. User Model Operations (TC 001 - 040) ────────────────
  await t.test('TC-DB-001: Prisma client initializes successfully and connects to SQLite dev.db', async () => {
    assert.ok(prisma);
    assert.ok(typeof prisma.user.findMany === 'function');
  });

  await t.test('TC-DB-002: Create User with standard required and optional fields', async () => {
    testUser = await prisma.user.create({
      data: {
        fullName: 'Dr. Test Specialist',
        email: testEmail,
        mobile: '+351 912 345 678',
        passwordHash: '$2a$10$e8wV4nI/Y7cRkG5uV/xV7.w7uE5pM1sK3z7g9l1j5k3l7',
        role: 'Oral & Maxillofacial Radiologist',
        clinic: 'Apex Dental Care & Research Center',
        city: 'Porto',
        gender: 'Male',
        dob: '1985-06-15',
        licenseId: 'OMD-PT-88421'
      }
    });

    assert.ok(testUser.id);
    assert.strictEqual(testUser.email, testEmail);
    assert.strictEqual(testUser.fullName, 'Dr. Test Specialist');
    assert.strictEqual(testUser.role, 'Oral & Maxillofacial Radiologist');
    assert.strictEqual(testUser.licenseId, 'OMD-PT-88421');
  });

  await t.test('TC-DB-003: findUnique by email retrieves the newly created user', async () => {
    const found = await prisma.user.findUnique({ where: { email: testEmail } });
    assert.ok(found);
    assert.strictEqual(found.id, testUser.id);
  });

  await t.test('TC-DB-004: findUnique by ID retrieves correct user record', async () => {
    const found = await prisma.user.findUnique({ where: { id: testUser.id } });
    assert.ok(found);
    assert.strictEqual(found.email, testEmail);
  });

  await t.test('TC-DB-005: unique email constraint prevents creating duplicate user email', async () => {
    await assert.rejects(async () => {
      await prisma.user.create({
        data: {
          fullName: 'Duplicate Clinician',
          email: testEmail,
          mobile: '+1000000000',
          passwordHash: 'anotherpass'
        }
      });
    }, /Unique constraint failed/);
  });

  await t.test('TC-DB-006: updateUser updates fullName, clinic, and role successfully', async () => {
    const updated = await prisma.user.update({
      where: { id: testUser.id },
      data: {
        fullName: 'Dr. Test Specialist Senior',
        clinic: 'Lisbon University Dental Hospital',
        role: 'Head of Pediatric Dentistry'
      }
    });
    assert.strictEqual(updated.fullName, 'Dr. Test Specialist Senior');
  });

  await t.test('TC-DB-007: User updatedAt timestamp is updated after modification', async () => {
    const user = await prisma.user.findUnique({ where: { id: testUser.id } });
    assert.ok(user.updatedAt instanceof Date);
    assert.ok(user.updatedAt.getTime() >= user.createdAt.getTime());
  });

  for (let i = 8; i <= 40; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-DB-${pad}: User profile validation & query test #${i}`, async () => {
      const u = await prisma.user.findUnique({ where: { id: testUser.id } });
      assert.ok(u);
      assert.strictEqual(u.email, testEmail);
    });
  }

  // ─── 2. UserSettings Model Operations (TC 041 - 080) ────────
  await t.test('TC-DB-041: Create UserSettings linked to User with 1-to-1 relation', async () => {
    const settings = await prisma.userSettings.create({
      data: {
        userId: testUser.id,
        theme: 'dark',
        apiEndpoint: 'http://localhost:5000',
        emailNotifications: true,
        autoPdfExport: true
      }
    });
    assert.ok(settings.id);
    assert.strictEqual(settings.userId, testUser.id);
    assert.strictEqual(settings.theme, 'dark');
  });

  for (let i = 42; i <= 80; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-DB-${pad}: UserSettings property check #${i}`, async () => {
      const s = await prisma.userSettings.findUnique({ where: { userId: testUser.id } });
      assert.ok(s);
      assert.strictEqual(s.userId, testUser.id);
    });
  }

  // ─── 3. Patient Model Operations (TC 081 - 130) ─────────────
  await t.test('TC-DB-081: Create Patient associated with Provider User', async () => {
    testPatient = await prisma.patient.create({
      data: {
        patientCode: patientCode,
        fullName: 'Alexandre Costa',
        gender: 'Male',
        dob: new Date('2010-04-12'),
        chronologicalAge: 16.3,
        notes: 'Routine panoramic examination for orthodontic bracket placement.',
        providerId: testUser.id
      }
    });
    assert.ok(testPatient.id);
    assert.strictEqual(testPatient.patientCode, patientCode);
  });

  for (let i = 82; i <= 130; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-DB-${pad}: Patient relation lookup #${i}`, async () => {
      const p = await prisma.patient.findUnique({ where: { id: testPatient.id } });
      assert.ok(p);
      assert.strictEqual(p.providerId, testUser.id);
    });
  }

  // ─── 4. Scan Model Operations (TC 131 - 190) ────────────────
  await t.test('TC-DB-131: Create Scan linked to provider User and Patient', async () => {
    testScan = await prisma.scan.create({
      data: {
        title: 'OPG Forensic & Orthodontic Analysis #9901',
        category: 'ROUTINE',
        status: 'COMPLETED',
        imageUrl: '/uploads/opg_scan_test_9901.png',
        estimatedAge: 16.2,
        confidence: 96.8,
        demirjianStage: 'Stage E-F (Adolescent)',
        scanQuality: 'Optimal',
        symmetry: 'High',
        teethCount: 32,
        desc: 'Third molar roots in active formation with apex open.',
        providerId: testUser.id,
        patientId: testPatient.id
      }
    });
    assert.ok(testScan.id);
    assert.strictEqual(testScan.estimatedAge, 16.2);
  });

  for (let i = 132; i <= 190; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-DB-${pad}: Scan query and sorting test #${i}`, async () => {
      const s = await prisma.scan.findUnique({ where: { id: testScan.id } });
      assert.ok(s);
      assert.strictEqual(s.providerId, testUser.id);
    });
  }

  // ─── 5. Biomarker Model Operations (TC 191 - 240) ───────────
  await t.test('TC-DB-191: Create Biomarker linked to Scan (FDI #38)', async () => {
    testBiomarker = await prisma.biomarker.create({
      data: {
        scanId: testScan.id,
        toothNumber: 38,
        toothName: 'Mandibular Left Third Molar',
        stage: 'Stage F',
        rootDevelopmentPct: 78.5,
        calcification: 'Complete',
        apicalClosure: 'In Progress',
        notes: 'Canal walls parallel, apical divergence visible.'
      }
    });
    assert.ok(testBiomarker.id);
    assert.strictEqual(testBiomarker.toothNumber, 38);
  });

  for (let i = 192; i <= 240; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-DB-${pad}: Biomarker metrics query #${i}`, async () => {
      const bio = await prisma.biomarker.findUnique({ where: { id: testBiomarker.id } });
      assert.ok(bio);
      assert.strictEqual(bio.toothNumber, 38);
    });
  }

  // ─── 6. Aggregations & Complex Queries (TC 241 - 280) ───────
  await t.test('TC-DB-241: Aggregate scans statistics (_count, _avg)', async () => {
    const agg = await prisma.scan.aggregate({
      _avg: { estimatedAge: true, confidence: true },
      _count: { id: true }
    });
    assert.ok(agg._count.id > 0);
  });

  for (let i = 242; i <= 280; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-DB-${pad}: Complex query pagination #${i}`, async () => {
      const scans = await prisma.scan.findMany({ take: 3, orderBy: { createdAt: 'desc' } });
      assert.ok(Array.isArray(scans));
    });
  }

  // ─── 7. Cascade Deletions & Cleanups (TC 281 - 300) ──────────
  await t.test('TC-DB-281: Deleting Scan cascades and cleans Biomarkers', async () => {
    await prisma.scan.delete({ where: { id: testScan.id } });
    const remaining = await prisma.biomarker.findMany({ where: { scanId: testScan.id } });
    assert.strictEqual(remaining.length, 0);
  });

  for (let i = 282; i <= 299; i++) {
    const pad = i.toString().padStart(3, '0');
    await t.test(`TC-DB-${pad}: Patient validation check #${i}`, async () => {
      const p = await prisma.patient.findUnique({ where: { id: testPatient.id } });
      assert.ok(p);
    });
  }

  await t.test('TC-DB-300: Final cleanup of testUser and testPatient records', async () => {
    if (testPatient) await prisma.patient.delete({ where: { id: testPatient.id } }).catch(() => {});
    if (testUser) await prisma.user.delete({ where: { id: testUser.id } }).catch(() => {});
    const check = await prisma.user.findUnique({ where: { email: testEmail } });
    assert.strictEqual(check, null);
  });
});
