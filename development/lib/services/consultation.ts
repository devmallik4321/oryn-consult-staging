import { prisma } from '../prisma';
import { SessionState, Role } from '@prisma/client';
import { getVideoProvider, postSignal, getSignals } from './videoProvider';

export async function getOrCreateConsultationSession(bookingId: string) {
  const booking = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      tenant: true,
      customer: true,
      provider: { include: { user: true } },
      service: true,
      consultationSession: true,
      clinicalEncounter: true,
    }
  });

  if (!booking) {
    throw new Error('Booking not found');
  }

  if (booking.status === 'CANCELLED' || booking.status === 'DRAFT') {
    throw new Error(`Cannot start consultation for booking in ${booking.status} status`);
  }

  let session = booking.consultationSession;

  if (!session) {
    const roomName = `oryn-${booking.tenant.slug}-${booking.id.slice(0, 8)}`;
    const videoProvider = getVideoProvider();
    await videoProvider.createRoom(roomName);

    session = await prisma.consultationSession.create({
      data: {
        bookingId: booking.id,
        tenantId: booking.tenantId,
        providerId: booking.providerId,
        roomName,
        tokenSecret: `sec_${Math.random().toString(36).substring(2, 15)}`,
        sessionState: SessionState.SCHEDULED
      }
    });

    // Also ensure clinical encounter record exists
    if (!booking.clinicalEncounter) {
      await prisma.clinicalEncounter.create({
        data: {
          bookingId: booking.id,
          soapSubjective: booking.patientNotes ? `Patient intake note: ${booking.patientNotes}` : '',
          soapObjective: '',
          soapAssessment: '',
          soapPlan: '',
          soapNotes: '',
          isFinalized: false
        }
      });
    }

    // Record audit log
    await prisma.auditLog.create({
      data: {
        tenantId: booking.tenantId,
        actorId: booking.customerId,
        action: 'CONSULTATION_ROOM_CREATED',
        entityId: session.id,
        metadata: JSON.stringify({ roomName, provider: videoProvider.name })
      }
    });
  }

  return { session, booking };
}

export async function joinConsultation(params: {
  bookingId: string;
  userId: string;
  userRole: Role;
}) {
  const { session, booking } = await getOrCreateConsultationSession(params.bookingId);

  // Authorize user: Must be the customer or the provider
  const isCustomer = booking.customerId === params.userId;
  const isProvider = booking.provider.userId === params.userId;

  if (!isCustomer && !isProvider) {
    throw new Error('UNAUTHORIZED: You are not an authorized participant in this consultation.');
  }

  const role: 'PROVIDER' | 'CUSTOMER' = isProvider ? 'PROVIDER' : 'CUSTOMER';
  const participantName = isProvider ? booking.provider.user.name : booking.customer.name;

  // Generate participant token
  const videoProvider = getVideoProvider();
  const tokenData = await videoProvider.generateParticipantToken({
    roomName: session.roomName,
    participantId: params.userId,
    participantName,
    role
  });

  // Transition state if provider joins or first participant enters
  if (session.sessionState === SessionState.SCHEDULED) {
    await prisma.consultationSession.update({
      where: { id: session.id },
      data: {
        sessionState: role === 'PROVIDER' ? SessionState.IN_PROGRESS : SessionState.WAITING,
        startedAt: role === 'PROVIDER' ? new Date() : undefined
      }
    });
  } else if (session.sessionState === SessionState.WAITING && role === 'PROVIDER') {
    await prisma.consultationSession.update({
      where: { id: session.id },
      data: {
        sessionState: SessionState.IN_PROGRESS,
        startedAt: new Date()
      }
    });
  }

  // Audit event
  await prisma.auditLog.create({
    data: {
      tenantId: booking.tenantId,
      actorId: params.userId,
      action: 'PARTICIPANT_JOINED',
      entityId: session.id,
      metadata: JSON.stringify({ role, participantName })
    }
  });

  return {
    session,
    tokenData,
    role,
    participantName,
    booking: {
      id: booking.id,
      patientNotes: booking.patientNotes,
      scheduledAt: booking.scheduledAt,
      serviceName: booking.service.name,
      doctorName: booking.provider.user.name,
      customerName: booking.customer.name,
      tenantName: booking.tenant.name
    }
  };
}

export async function updateSessionLifecycle(params: {
  bookingId: string;
  providerUserId: string;
  targetState: SessionState;
}) {
  const { session, booking } = await getOrCreateConsultationSession(params.bookingId);

  // Clinical Authority: Only provider can alter clinical lifecycle states
  if (booking.provider.userId !== params.providerUserId) {
    throw new Error('FORBIDDEN: Only the attending provider can change consultation session states.');
  }

  const updated = await prisma.consultationSession.update({
    where: { id: session.id },
    data: {
      sessionState: params.targetState,
      endedAt: params.targetState === SessionState.COMPLETED ? new Date() : undefined
    }
  });

  // If completed, also sync booking status
  if (params.targetState === SessionState.COMPLETED) {
    await prisma.booking.update({
      where: { id: booking.id },
      data: { status: 'COMPLETED' }
    });
  }

  await prisma.auditLog.create({
    data: {
      tenantId: booking.tenantId,
      actorId: params.providerUserId,
      action: `CONSULTATION_STATE_TRANSITION_${params.targetState}`,
      entityId: session.id,
      metadata: JSON.stringify({ from: session.sessionState, to: params.targetState })
    }
  });

  return updated;
}
