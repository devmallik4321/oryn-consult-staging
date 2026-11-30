import { prisma } from '../prisma';

export async function releaseMedicalRecordToPatient(params: {
  bookingId: string;
  providerUserId: string;
}) {
  const booking = await prisma.booking.findUnique({
    where: { id: params.bookingId },
    include: {
      provider: { include: { user: true } },
      clinicalEncounter: true,
      tenant: true,
      customer: true,
      service: true
    }
  });

  if (!booking) throw new Error('Booking not found');

  if (booking.provider.userId !== params.providerUserId) {
    throw new Error('FORBIDDEN: Only the attending provider can authorize patient release of clinical records.');
  }

  if (!booking.clinicalEncounter || !booking.clinicalEncounter.isFinalized) {
    throw new Error('PRECONDITION_FAILED: Clinical encounter notes must be signed and finalized before release.');
  }

  // Update Encounter Release flag
  const updatedEncounter = await prisma.clinicalEncounter.update({
    where: { bookingId: params.bookingId },
    data: {
      isReleasedToPatient: true,
      releasedAt: new Date()
    }
  });

  // Generate / Store Consultation Report Snapshot
  const reportNumber = `RPT-${booking.tenant.slug.toUpperCase()}-${booking.id.slice(0, 8).toUpperCase()}`;
  const summary = {
    reportNumber,
    clinicName: booking.tenant.name,
    patientName: booking.customer.name,
    doctorName: booking.provider.user ? booking.provider.user.name : 'Attending Physician',
    specialty: booking.provider.specialization,
    consultationDate: booking.scheduledAt,
    diagnosisCode: updatedEncounter.diagnosisCode || 'Clinical Consultation',
    assessment: updatedEncounter.soapAssessment,
    plan: updatedEncounter.soapPlan,
    signedAt: updatedEncounter.signedAt,
    signedBy: booking.provider.user ? booking.provider.user.name : params.providerUserId
  };

  const report = await prisma.consultationReport.upsert({
    where: { bookingId: params.bookingId },
    update: {
      reportNumber,
      summaryJson: JSON.stringify(summary),
      releasedBy: params.providerUserId,
      releasedAt: new Date()
    },
    create: {
      bookingId: params.bookingId,
      reportNumber,
      pdfPath: `/vault/reports/${reportNumber}.pdf`,
      summaryJson: JSON.stringify(summary),
      releasedBy: params.providerUserId
    }
  });

  await prisma.auditLog.create({
    data: {
      tenantId: booking.tenantId,
      actorId: params.providerUserId,
      action: 'MEDICAL_RECORD_RELEASED_TO_PATIENT',
      entityId: report.id,
      metadata: JSON.stringify({ reportNumber, bookingId: params.bookingId })
    }
  });

  return { updatedEncounter, report };
}

export async function getPatientMedicalRecord(params: {
  bookingId: string;
  customerId: string;
}) {
  const booking = await prisma.booking.findUnique({
    where: { id: params.bookingId },
    include: {
      tenant: true,
      provider: { include: { user: true } },
      customer: true,
      clinicalEncounter: true,
      consultationReport: true,
      consultationSession: { include: { documents: true } }
    }
  });

  if (!booking) throw new Error('Booking not found');

  if (booking.customerId !== params.customerId) {
    throw new Error('UNAUTHORIZED: You can only access your own medical records.');
  }

  // If notes are not released by the doctor, do not expose internal draft clinical notes
  const isReleased = booking.clinicalEncounter?.isReleasedToPatient;

  return {
    bookingId: booking.id,
    clinicName: booking.tenant.name,
    doctorName: booking.provider.user.name,
    doctorSpecialty: booking.provider.specialization,
    scheduledAt: booking.scheduledAt,
    patientNotes: booking.patientNotes,
    isReleased: Boolean(isReleased),
    report: isReleased ? booking.consultationReport : null,
    encounterSummary: isReleased ? {
      diagnosisCode: booking.clinicalEncounter?.diagnosisCode,
      assessment: booking.clinicalEncounter?.soapAssessment,
      plan: booking.clinicalEncounter?.soapPlan,
      signedAt: booking.clinicalEncounter?.signedAt
    } : null
  };
}
