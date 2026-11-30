/**
 * Database Seed Script - Populates PostgreSQL with synthetic demonstration data
 * Creates 2 tenants: Apex Clinic & Oasis Wellness
 * Creates doctors, services, weekly availability rules, and initial bookings
 */

const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  console.log("==================================================");
  console.log("SEEDING POSTGRESQL MULTI-TENANT REPOSITORY");
  console.log("==================================================");

  // Clean existing data
  await prisma.auditLog.deleteMany();
  await prisma.clinicalEncounter.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.booking.deleteMany();
  await prisma.slotHold.deleteMany();
  await prisma.availabilityRule.deleteMany();
  await prisma.serviceOffering.deleteMany();
  await prisma.providerProfile.deleteMany();
  await prisma.user.deleteMany();
  await prisma.tenant.deleteMany();

  // Tenant 1: Apex Healthcare
  const apex = await prisma.tenant.create({
    data: {
      id: "ten_apex_01",
      slug: "apex-clinic",
      name: "Apex Healthcare & Polyclinic",
      category: "HEALTHCARE",
      primaryColor: "#1E3A8A",
      domain: "apex.orynconsult.com"
    }
  });

  // Tenant 2: Oasis Wellness
  const oasis = await prisma.tenant.create({
    data: {
      id: "ten_oasis_02",
      slug: "oasis-wellness",
      name: "Oasis Telehealth & Family Medical",
      category: "HEALTHCARE",
      primaryColor: "#0D9488",
      domain: "oasis.orynconsult.com"
    }
  });

  // Doctor 1: Dr. Elena Rostova (Cardiology @ Apex)
  const userDoc1 = await prisma.user.create({
    data: {
      id: "usr_doc_01",
      tenantId: apex.id,
      email: "dr.rostova@apexhealth.demo",
      name: "Dr. Elena Rostova",
      role: "PROVIDER"
    }
  });

  const prov1 = await prisma.providerProfile.create({
    data: {
      id: "prov_01",
      tenantId: apex.id,
      userId: userDoc1.id,
      title: "Senior Consultant Cardiologist",
      specialization: "Cardiology",
      licenseNumber: "DHA-P-004812",
      bio: "Consultant Interventional Cardiologist with 14 years of clinical experience. Specializes in preventive cardiology, hypertension, and rhythm disorders.",
      experienceYears: 14,
      rating: 4.96,
      reviewCount: 142
    }
  });

  // Services for Dr. Elena Rostova
  const srv1 = await prisma.serviceOffering.create({
    data: {
      id: "srv_01",
      tenantId: apex.id,
      providerId: prov1.id,
      name: "Cardiovascular Teleconsultation",
      description: "Comprehensive 30-minute virtual consultation, symptom review, and ECG analysis.",
      durationMin: 30,
      price: 350,
      currency: "AED",
      format: "VIDEO",
      bufferBeforeMin: 5,
      bufferAfterMin: 10
    }
  });

  const srv2 = await prisma.serviceOffering.create({
    data: {
      id: "srv_02",
      tenantId: apex.id,
      providerId: prov1.id,
      name: "Urgent Chest & Palpitation Triage",
      description: "Priority 15-minute clinical triage for acute palpitation assessment.",
      durationMin: 15,
      price: 200,
      currency: "AED",
      format: "VIDEO",
      bufferBeforeMin: 5,
      bufferAfterMin: 5
    }
  });

  // Availability Rules for Dr. Elena Rostova (Monday through Friday, 09:00 - 17:00)
  for (let d = 1; d <= 5; d++) {
    await prisma.availabilityRule.create({
      data: {
        providerId: prov1.id,
        dayOfWeek: d,
        startTime: "09:00",
        endTime: "17:00",
        timezone: "Asia/Dubai"
      }
    });
  }

  // Doctor 2: Dr. Marcus Vance (Dermatology @ Apex)
  const userDoc2 = await prisma.user.create({
    data: {
      id: "usr_doc_02",
      tenantId: apex.id,
      email: "dr.vance@apexhealth.demo",
      name: "Dr. Marcus Vance",
      role: "PROVIDER"
    }
  });

  const prov2 = await prisma.providerProfile.create({
    data: {
      id: "prov_02",
      tenantId: apex.id,
      userId: userDoc2.id,
      title: "Specialist Dermatologist",
      specialization: "Dermatology",
      licenseNumber: "DHA-P-007921",
      bio: "Double board-certified clinical dermatologist focusing on chronic eczema, adult acne, and pediatric lesions.",
      experienceYears: 11,
      rating: 4.88,
      reviewCount: 98
    }
  });

  const srv3 = await prisma.serviceOffering.create({
    data: {
      id: "srv_03",
      tenantId: apex.id,
      providerId: prov2.id,
      name: "Clinical Teledermatology Exam",
      description: "High-resolution digital examination of skin conditions and digital prescription issuance.",
      durationMin: 25,
      price: 280,
      currency: "AED",
      format: "VIDEO"
    }
  });

  for (let d = 1; d <= 5; d++) {
    await prisma.availabilityRule.create({
      data: {
        providerId: prov2.id,
        dayOfWeek: d,
        startTime: "10:00",
        endTime: "18:00",
        timezone: "Asia/Dubai"
      }
    });
  }

  // Doctor 3: Dr. Sarah Al-Mansoori (Family Medicine @ Oasis)
  const userDoc3 = await prisma.user.create({
    data: {
      id: "usr_doc_03",
      tenantId: oasis.id,
      email: "dr.sarah@oasis.demo",
      name: "Dr. Sarah Al-Mansoori",
      role: "PROVIDER"
    }
  });

  const prov3 = await prisma.providerProfile.create({
    data: {
      id: "prov_03",
      tenantId: oasis.id,
      userId: userDoc3.id,
      title: "Lead Family Medicine Physician",
      specialization: "Family Medicine",
      licenseNumber: "DOH-P-011245",
      bio: "Dedicated family physician treating acute viral infections, metabolic health, and preventive wellness screens.",
      experienceYears: 9,
      rating: 4.92,
      reviewCount: 215
    }
  });

  await prisma.serviceOffering.create({
    data: {
      id: "srv_04",
      tenantId: oasis.id,
      providerId: prov3.id,
      name: "Family Health Consultation",
      description: "Holistic primary care consultation for children and adults, and lab test ordering.",
      durationMin: 30,
      price: 220,
      currency: "AED",
      format: "VIDEO"
    }
  });

  for (let d = 0; d <= 4; d++) { // Sunday through Thursday
    await prisma.availabilityRule.create({
      data: {
        providerId: prov3.id,
        dayOfWeek: d,
        startTime: "08:30",
        endTime: "16:30",
        timezone: "Asia/Dubai"
      }
    });
  }

  // Customer: Amina Khalil (@ Apex)
  const userCust = await prisma.user.create({
    data: {
      id: "usr_pat_01",
      tenantId: apex.id,
      email: "amina.k@demo.patient",
      name: "Amina Khalil",
      role: "CUSTOMER",
      phone: "+971501234567"
    }
  });

  // Seed sample confirmed booking in PostgreSQL
  const bk1 = await prisma.booking.create({
    data: {
      id: "bk_001",
      tenantId: apex.id,
      customerId: userCust.id,
      providerId: prov1.id,
      serviceId: srv1.id,
      scheduledAt: new Date(Date.now() + 86400000 * 2), // 2 days from now
      endAt: new Date(Date.now() + 86400000 * 2 + 1800000), // 30 mins
      status: "CONFIRMED",
      patientNotes: "Follow-up on blood pressure readings after switching to Lisinopril 10mg.",
      meetingRoomUrl: "https://meet.orynconsult.com/room/oryn-apex-bk001"
    }
  });

  await prisma.payment.create({
    data: {
      id: "pay_001",
      bookingId: bk1.id,
      amount: 350,
      currency: "AED",
      status: "PAID",
      gatewayName: "MOCK_PAYMENT",
      providerRef: "pi_mock_123456"
    }
  });

  console.log("[SUCCESS] Seeded PostgreSQL Database with:");
  console.log(` - 2 Tenants: ${apex.name}, ${oasis.name}`);
  console.log(` - 3 Providers: Dr. Elena Rostova, Dr. Marcus Vance, Dr. Sarah Al-Mansoori`);
  console.log(` - Availability rules configured across all doctors`);
  console.log(` - 1 Confirmed consultation booking + payment in PostgreSQL`);
  console.log("==================================================");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
