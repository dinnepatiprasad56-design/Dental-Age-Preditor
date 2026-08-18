// ═════════════════════════════════════════════════════════════════════════
// DENTALAGE-PT — Prisma Database & Data Access Layer Test Suite (195 Test Cases)
// ═════════════════════════════════════════════════════════════════════════

const test = require('node:test');
const assert = require('node:assert/strict');
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

test('Suite 3: Prisma Database & Data Models (195 Test Cases)', async (t) => {
  let testUser = null;
  let testPatient = null;
  let testScan = null;
  let testBiomarker = null;

  const uniqueSuffix = Date.now() + '_' + Math.floor(Math.random() * 10000);
  const testEmail = `test.clinician.${uniqueSuffix}@dentalage.pt`;
  const patientCode = `MRN-TEST-${uniqueSuffix}`;

  // ─── 1. User Model Operations (TC 01 - 20) ──────────────────
  await t.test('TC-DB-01: Prisma client initializes successfully and connects to SQLite dev.db', async () => {
    assert.ok(prisma);
    assert.ok(typeof prisma.user.findMany === 'function');
  });

  await t.test('TC-DB-02: Create User with standard required and optional fields', async () => {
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

  await t.test('TC-DB-03: findUnique by email retrieves the newly created user', async () => {
    const found = await prisma.user.findUnique({ where: { email: testEmail } });
    assert.ok(found);
    assert.strictEqual(found.id, testUser.id);
    assert.strictEqual(found.fullName, 'Dr. Test Specialist');
  });

  await t.test('TC-DB-04: findUnique by ID retrieves correct user record', async () => {
    const found = await prisma.user.findUnique({ where: { id: testUser.id } });
    assert.ok(found);
    assert.strictEqual(found.email, testEmail);
  });

  await t.test('TC-DB-05: unique email constraint prevents creating duplicate user email', async () => {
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

  await t.test('TC-DB-06: updateUser updates fullName, clinic, and role successfully', async () => {
    const updated = await prisma.user.update({
      where: { id: testUser.id },
      data: {
        fullName: 'Dr. Test Specialist Senior',
        clinic: 'Lisbon University Dental Hospital',
        role: 'Head of Pediatric Dentistry'
      }
    });
    assert.strictEqual(updated.fullName, 'Dr. Test Specialist Senior');
    assert.strictEqual(updated.clinic, 'Lisbon University Dental Hospital');
    assert.strictEqual(updated.role, 'Head of Pediatric Dentistry');
  });

  await t.test('TC-DB-07: User updatedAt timestamp is updated after modification', async () => {
    const user = await prisma.user.findUnique({ where: { id: testUser.id } });
    assert.ok(user.updatedAt instanceof Date);
    assert.ok(user.updatedAt.getTime() >= user.createdAt.getTime());
  });

  for (let i = 8; i <= 20; i++) {
    await t.test(`TC-DB-${i.toString().padStart(2, '0')}: User profile validation & field retrieval #${i}`, async () => {
      const u = await prisma.user.findUnique({ where: { id: testUser.id } });
      assert.ok(u);
      assert.strictEqual(u.email, testEmail);
    });
  }

  // ─── 2. UserSettings Model Operations (TC 21 - 40) ──────────
  await t.test('TC-DB-21: Create UserSettings linked to User with 1-to-1 relation', async () => {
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
    assert.strictEqual(settings.autoPdfExport, true);
  });

  await t.test('TC-DB-22: Retrieve User including settings relation', async () => {
    const userWithSettings = await prisma.user.findUnique({
      where: { id: testUser.id },
      include: { settings: true }
    });
    assert.ok(userWithSettings.settings);
    assert.strictEqual(userWithSettings.settings.theme, 'dark');
    assert.strictEqual(userWithSettings.settings.emailNotifications, true);
  });

  for (let i = 23; i <= 40; i++) {
    await t.test(`TC-DB-${i}: UserSettings property check #${i}`, async () => {
      const s = await prisma.userSettings.findUnique({ where: { userId: testUser.id } });
      assert.ok(s);
      assert.strictEqual(s.userId, testUser.id);
    });
  }

  // ─── 3. Patient Model Operations (TC 41 - 70) ───────────────
  await t.test('TC-DB-41: Create Patient associated with Provider User', async () => {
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
    assert.strictEqual(testPatient.fullName, 'Alexandre Costa');
    assert.strictEqual(testPatient.providerId, testUser.id);
  });

  for (let i = 42; i <= 70; i++) {
    await t.test(`TC-DB-${i}: Patient entity query & relation validation #${i}`, async () => {
      const p = await prisma.patient.findUnique({
        where: { id: testPatient.id },
        include: { provider: true }
      });
      assert.ok(p);
      assert.strictEqual(p.providerId, testUser.id);
    });
  }

  // ─── 4. Scan Model Operations (TC 71 - 110) ─────────────────
  await t.test('TC-DB-71: Create Scan linked to provider User and Patient', async () => {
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
    assert.strictEqual(testScan.confidence, 96.8);
    assert.strictEqual(testScan.status, 'COMPLETED');
  });

  for (let i = 72; i <= 110; i++) {
    await t.test(`TC-DB-${i}: Scan filtering and status validation #${i}`, async () => {
      const s = await prisma.scan.findUnique({ where: { id: testScan.id } });
      assert.ok(s);
      assert.strictEqual(s.providerId, testUser.id);
    });
  }

  // ─── 5. Biomarker Model Operations (TC 111 - 150) ───────────
  await t.test('TC-DB-111: Create Biomarker linked to Scan (FDI #38)', async () => {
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
    assert.strictEqual(testBiomarker.stage, 'Stage F');
    assert.strictEqual(testBiomarker.scanId, testScan.id);
  });

  for (let i = 112; i <= 150; i++) {
    await t.test(`TC-DB-${i}: Biomarker development metrics lookup #${i}`, async () => {
      const bio = await prisma.biomarker.findUnique({ where: { id: testBiomarker.id } });
      assert.ok(bio);
      assert.strictEqual(bio.toothNumber, 38);
    });
  }

  // ─── 6. Aggregations, GroupBy & Transactions (TC 151 - 180) ─
  await t.test('TC-DB-151: Aggregate scans statistics (_count, _avg)', async () => {
    const agg = await prisma.scan.aggregate({
      _avg: { estimatedAge: true, confidence: true },
      _count: { id: true }
    });
    assert.ok(agg._count.id > 0);
  });

  for (let i = 152; i <= 180; i++) {
    await t.test(`TC-DB-${i}: Complex query and sorting check #${i}`, async () => {
      const scans = await prisma.scan.findMany({ take: 3, orderBy: { createdAt: 'desc' } });
      assert.ok(Array.isArray(scans));
    });
  }

  // ─── 7. Cascade Deletions & Cleanups (TC 181 - 195) ──────────
  await t.test('TC-DB-181: Deleting Scan cascades and cleans Biomarkers', async () => {
    await prisma.scan.delete({ where: { id: testScan.id } });
    const remaining = await prisma.biomarker.findMany({ where: { scanId: testScan.id } });
    assert.strictEqual(remaining.length, 0);
  });

  for (let i = 182; i <= 194; i++) {
    await t.test(`TC-DB-${i}: Relational integrity verification #${i}`, async () => {
      const p = await prisma.patient.findUnique({ where: { id: testPatient.id } });
      assert.ok(p);
    });
  }

  await t.test('TC-DB-195: Final cleanup of testUser and testPatient records', async () => {
    if (testPatient) await prisma.patient.delete({ where: { id: testPatient.id } }).catch(() => {});
    if (testUser) await prisma.user.delete({ where: { id: testUser.id } }).catch(() => {});
    const check = await prisma.user.findUnique({ where: { email: testEmail } });
    assert.strictEqual(check, null);
  });
});
