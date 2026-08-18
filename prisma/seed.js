const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding DENTALAGE-PT Database...');

  // 1. Create Default Provider / User
  const provider = await prisma.user.upsert({
    where: { email: 'dr.smith@dentalage.pt' },
    update: {},
    create: {
      fullName: 'Dr. John Smith',
      email: 'dr.smith@dentalage.pt',
      mobile: '+1 (555) 234-5678',
      passwordHash: '$2b$10$e9Q1O4...hashedPasswordPlaceholder',
      gender: 'Male',
      dob: '1985-06-15',
      city: 'New York, USA',
      role: 'Maxillofacial Radiologist',
      licenseId: 'DENT-84920-IN',
      clinic: 'Apex Dental Care & Research Center'
    }
  });

  console.log(`✅ Provider created/found: ${provider.fullName} (${provider.email})`);

  // 2. Create User Settings
  await prisma.userSettings.upsert({
    where: { userId: provider.id },
    update: {},
    create: {
      userId: provider.id,
      theme: 'dark',
      apiEndpoint: 'http://localhost:8000',
      emailNotifications: true,
      autoPdfExport: false
    }
  });

  // 3. Create Sample Patient
  const patient = await prisma.patient.upsert({
    where: { patientCode: 'PAT-2026-0091' },
    update: {},
    create: {
      patientCode: 'PAT-2026-0091',
      fullName: 'Alex Vance',
      gender: 'Male',
      chronologicalAge: 27.5,
      notes: 'Routine OPG scan for wisdom tooth development assessment.',
      providerId: provider.id
    }
  });

  console.log(`✅ Patient created: ${patient.fullName} (${patient.patientCode})`);

  // 4. Create Sample Scans
  const scan1 = await prisma.scan.create({
    data: {
      title: 'Comprehensive Scan #842',
      category: 'ROUTINE',
      status: 'COMPLETED',
      estimatedAge: 28.2,
      confidence: 98.0,
      demirjianStage: 'Stage G',
      scanQuality: 'Optimal',
      symmetry: 'High',
      teethCount: 32,
      desc: '32 Teeth Scanned. All structures within normal parameters.',
      providerId: provider.id,
      patientId: patient.id,
      biomarkers: {
        create: [
          {
            toothNumber: 38,
            toothName: 'Mandibular Left Third Molar',
            stage: 'Stage G',
            rootDevelopmentPct: 94.0,
            calcification: 'Complete',
            apicalClosure: 'In Progress',
            notes: 'Crown formation complete, root length nearing apex.'
          },
          {
            toothNumber: 47,
            toothName: 'Mandibular Right Second Molar',
            stage: 'Stage H',
            rootDevelopmentPct: 100.0,
            calcification: 'Complete',
            apicalClosure: 'Complete',
            notes: 'Apical canal fully closed.'
          }
        ]
      }
    }
  });

  const scan2 = await prisma.scan.create({
    data: {
      title: 'Emergency Diagnostic #719',
      category: 'CRITICAL',
      status: 'COMPLETED',
      estimatedAge: 31.0,
      confidence: 84.0,
      demirjianStage: 'Stage H',
      scanQuality: 'Good',
      symmetry: 'Normal',
      teethCount: 32,
      desc: 'Enamel Decay Detected. Immediate clinical review recommended.',
      providerId: provider.id,
      patientId: patient.id
    }
  });

  console.log(`✅ Seeded ${scan1.title} and ${scan2.title}`);
  console.log('🎉 Seeding complete successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
