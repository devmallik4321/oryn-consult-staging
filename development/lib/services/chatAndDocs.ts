import { prisma } from '../prisma';

export async function sendConsultationMessage(params: {
  bookingId: string;
  senderId: string;
  content: string;
  attachmentUrl?: string;
}) {
  const session = await prisma.consultationSession.findUnique({
    where: { bookingId: params.bookingId },
    include: { booking: { include: { provider: true } } }
  });

  if (!session) {
    throw new Error('Consultation session does not exist.');
  }

  // Check authorization
  const isCustomer = session.booking.customerId === params.senderId;
  const isProvider = session.booking.provider.userId === params.senderId;

  if (!isCustomer && !isProvider) {
    throw new Error('UNAUTHORIZED: You cannot post messages to this consultation.');
  }

  const user = await prisma.user.findUnique({ where: { id: params.senderId } });
  if (!user) throw new Error('User not found');

  const message = await prisma.consultationMessage.create({
    data: {
      sessionId: session.id,
      tenantId: session.tenantId,
      senderId: params.senderId,
      senderRole: isProvider ? 'PROVIDER' : 'CUSTOMER',
      content: params.content,
      attachmentUrl: params.attachmentUrl
    },
    include: {
      sender: { select: { id: true, name: true, role: true } }
    }
  });

  return message;
}

export async function getConsultationMessages(params: {
  bookingId: string;
  userId: string;
}) {
  const session = await prisma.consultationSession.findUnique({
    where: { bookingId: params.bookingId },
    include: { booking: { include: { provider: true } } }
  });

  if (!session) {
    throw new Error('Consultation session does not exist.');
  }

  // Tenant / User Isolation
  const isCustomer = session.booking.customerId === params.userId;
  const isProvider = session.booking.provider.userId === params.userId;

  if (!isCustomer && !isProvider) {
    throw new Error('UNAUTHORIZED: You cannot view messages for this consultation.');
  }

  const messages = await prisma.consultationMessage.findMany({
    where: { sessionId: session.id },
    orderBy: { createdAt: 'asc' },
    include: {
      sender: { select: { id: true, name: true, role: true } }
    }
  });

  return messages;
}

export async function saveConsultationDocument(params: {
  bookingId: string;
  uploadedById: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  storagePath: string;
}) {
  const session = await prisma.consultationSession.findUnique({
    where: { bookingId: params.bookingId },
    include: { booking: { include: { provider: true } } }
  });

  if (!session) throw new Error('Session not found');

  const isCustomer = session.booking.customerId === params.uploadedById;
  const isProvider = session.booking.provider.userId === params.uploadedById;

  if (!isCustomer && !isProvider) {
    throw new Error('UNAUTHORIZED: Cannot upload document to this consultation.');
  }

  const doc = await prisma.consultationDocument.create({
    data: {
      sessionId: session.id,
      tenantId: session.tenantId,
      uploadedById: params.uploadedById,
      fileName: params.fileName,
      fileSize: params.fileSize,
      mimeType: params.mimeType,
      storagePath: params.storagePath
    }
  });

  await prisma.auditLog.create({
    data: {
      tenantId: session.tenantId,
      actorId: params.uploadedById,
      action: 'CONSULTATION_DOCUMENT_UPLOADED',
      entityId: doc.id,
      metadata: JSON.stringify({ fileName: params.fileName, size: params.fileSize })
    }
  });

  return doc;
}

export async function getConsultationDocuments(params: {
  bookingId: string;
  userId: string;
}) {
  const session = await prisma.consultationSession.findUnique({
    where: { bookingId: params.bookingId },
    include: { booking: { include: { provider: true } } }
  });

  if (!session) throw new Error('Session not found');

  const isCustomer = session.booking.customerId === params.userId;
  const isProvider = session.booking.provider.userId === params.userId;

  if (!isCustomer && !isProvider) {
    throw new Error('UNAUTHORIZED: Cannot access documents for this consultation.');
  }

  return await prisma.consultationDocument.findMany({
    where: { sessionId: session.id },
    orderBy: { createdAt: 'desc' }
  });
}
