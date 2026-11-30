import { prisma } from '../prisma';
import { FulfilmentStatus } from '@prisma/client';

export async function createFulfilmentRequest(params: {
  tenantId: string;
  prescriptionId: string;
  pharmacyId: string;
  patientAddress: string;
  patientPhone: string;
  notes?: string;
}) {
  // Ensure prescription is signed and valid
  const prescription = await prisma.prescription.findUnique({
    where: { id: params.prescriptionId }
  });

  if (!prescription) throw new Error('Prescription not found');

  if (!prescription.isSigned) {
    throw new Error('PRECONDITION_FAILED: Only provider-signed prescriptions can be submitted for pharmacy fulfilment.');
  }

  const initialLog = [{
    status: FulfilmentStatus.SUBMITTED,
    timestamp: new Date().toISOString(),
    note: 'Order submitted by patient'
  }];

  const fulfilment = await prisma.pharmacyFulfilment.create({
    data: {
      tenantId: params.tenantId,
      prescriptionId: params.prescriptionId,
      pharmacyId: params.pharmacyId,
      status: FulfilmentStatus.SUBMITTED,
      patientAddress: params.patientAddress,
      patientPhone: params.patientPhone,
      notes: params.notes,
      statusHistory: JSON.stringify(initialLog)
    },
    include: {
      pharmacy: true,
      prescription: true
    }
  });

  return fulfilment;
}

export async function updateFulfilmentStatus(params: {
  fulfilmentId: string;
  tenantId: string;
  newStatus: FulfilmentStatus;
  note?: string;
  actorUserId?: string;
}) {
  const existing = await prisma.pharmacyFulfilment.findUnique({
    where: { id: params.fulfilmentId }
  });

  if (!existing) throw new Error('Fulfilment request not found');

  if (existing.tenantId !== params.tenantId) {
    throw new Error('UNAUTHORIZED: Cross-tenant pharmacy fulfilment access prohibited.');
  }

  let history: any[] = [];
  try {
    history = JSON.parse(existing.statusHistory || '[]');
  } catch (e) {
    history = [];
  }

  history.push({
    status: params.newStatus,
    timestamp: new Date().toISOString(),
    note: params.note || `Status transitioned to ${params.newStatus}`
  });

  const updated = await prisma.pharmacyFulfilment.update({
    where: { id: params.fulfilmentId },
    data: {
      status: params.newStatus,
      statusHistory: JSON.stringify(history),
      dispensedAt: params.newStatus === FulfilmentStatus.DELIVERED ? new Date() : undefined
    }
  });

  return updated;
}
