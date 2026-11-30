import { prisma } from '../prisma';

export interface SOAPInput {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
  diagnosisCode?: string;
  doctorNotes?: string;
}

export interface MedicationItem {
  name: string;
  dosage: string;
  route: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export async function saveSOAPNotes(params: {
  bookingId: string;
  providerUserId: string;
  soap: SOAPInput;
  finalize?: boolean;
}) {
  const booking = await prisma.booking.findUnique({
    where: { id: params.bookingId },
    include: { provider: true, clinicalEncounter: true }
  });

  if (!booking) throw new Error('Booking not found');

  // Provider Clinical Authority Gate
  if (booking.provider.userId !== params.providerUserId) {
    throw new Error('FORBIDDEN: Only the licensed provider attending this encounter can write or sign clinical notes.');
  }

  const existing = booking.clinicalEncounter;
  const isFinalized = Boolean(params.finalize);

  // If already finalized, increment version and create an audit log
  const newVersion = existing ? existing.version + 1 : 1;

  const encounter = await prisma.clinicalEncounter.upsert({
    where: { bookingId: params.bookingId },
    update: {
      soapSubjective: params.soap.subjective,
      soapObjective: params.soap.objective,
      soapAssessment: params.soap.assessment,
      soapPlan: params.soap.plan,
      soapNotes: `${params.soap.subjective}\n${params.soap.objective}\n${params.soap.assessment}\n${params.soap.plan}`,
      diagnosisCode: params.soap.diagnosisCode,
      doctorNotes: params.soap.doctorNotes,
      isFinalized,
      version: newVersion,
      signedAt: isFinalized ? new Date() : undefined,
      signedBy: isFinalized ? params.providerUserId : undefined
    },
    create: {
      bookingId: params.bookingId,
      soapSubjective: params.soap.subjective,
      soapObjective: params.soap.objective,
      soapAssessment: params.soap.assessment,
      soapPlan: params.soap.plan,
      soapNotes: `${params.soap.subjective}\n${params.soap.objective}\n${params.soap.assessment}\n${params.soap.plan}`,
      diagnosisCode: params.soap.diagnosisCode,
      doctorNotes: params.soap.doctorNotes,
      isFinalized,
      version: 1,
      signedAt: isFinalized ? new Date() : undefined,
      signedBy: isFinalized ? params.providerUserId : undefined
    }
  });

  await prisma.auditLog.create({
    data: {
      tenantId: booking.tenantId,
      actorId: params.providerUserId,
      action: isFinalized ? 'CLINICAL_NOTE_SIGNED' : 'CLINICAL_NOTE_SAVED_DRAFT',
      entityId: encounter.id,
      metadata: JSON.stringify({ version: newVersion, isFinalized })
    }
  });

  return encounter;
}

export async function createOrUpdatePrescription(params: {
  bookingId: string;
  providerUserId: string;
  patientName: string;
  medications: MedicationItem[];
  notes?: string;
  sign?: boolean;
}) {
  const booking = await prisma.booking.findUnique({
    where: { id: params.bookingId },
    include: { provider: true }
  });

  if (!booking) throw new Error('Booking not found');

  // Clinical Authority Gate
  if (booking.provider.userId !== params.providerUserId) {
    throw new Error('FORBIDDEN: Only the licensed provider can draft or sign prescriptions.');
  }

  const isSigned = Boolean(params.sign);

  let prescription = await prisma.prescription.findFirst({
    where: { bookingId: params.bookingId }
  });

  if (prescription) {
    prescription = await prisma.prescription.update({
      where: { id: prescription.id },
      data: {
        patientName: params.patientName,
        medications: JSON.stringify(params.medications),
        notes: params.notes,
        isDraft: !isSigned,
        isSigned,
        signedAt: isSigned ? new Date() : undefined,
        signedBy: isSigned ? params.providerUserId : undefined
      }
    });
  } else {
    prescription = await prisma.prescription.create({
      data: {
        tenantId: booking.tenantId,
        providerId: booking.providerId,
        bookingId: params.bookingId,
        patientName: params.patientName,
        medications: JSON.stringify(params.medications),
        notes: params.notes,
        isDraft: !isSigned,
        isSigned,
        signedAt: isSigned ? new Date() : undefined,
        signedBy: isSigned ? params.providerUserId : undefined
      }
    });
  }

  await prisma.auditLog.create({
    data: {
      tenantId: booking.tenantId,
      actorId: params.providerUserId,
      action: isSigned ? 'PRESCRIPTION_SIGNED' : 'PRESCRIPTION_DRAFT_SAVED',
      entityId: prescription.id,
      metadata: JSON.stringify({ isSigned, count: params.medications.length })
    }
  });

  return prescription;
}
