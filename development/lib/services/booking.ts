import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export interface PaymentIntentResult {
  success: boolean;
  transactionRef: string;
  status: 'PAID' | 'FAILED';
  error?: string;
}

export interface IPaymentGateway {
  charge(amount: number, currency: string, idempotencyKey: string, simulateFailure?: boolean): Promise<PaymentIntentResult>;
}

export class MockPaymentGateway implements IPaymentGateway {
  async charge(
    amount: number,
    currency: string,
    idempotencyKey: string,
    simulateFailure: boolean = false
  ): Promise<PaymentIntentResult> {
    if (simulateFailure) {
      return {
        success: false,
        transactionRef: `tx_failed_${crypto.randomBytes(8).toString('hex')}`,
        status: 'FAILED',
        error: 'Simulated payment authorization decline: insufficient funds or card rejected'
      };
    }

    return {
      success: true,
      transactionRef: `pi_mock_${crypto.randomBytes(12).toString('hex')}`,
      status: 'PAID'
    };
  }
}

export const paymentGateway = new MockPaymentGateway();

export interface CompleteBookingInput {
  tenantId: string;
  holdToken: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  patientNotes: string;
  idempotencyKey: string;
  simulatePaymentFailure?: boolean;
}

/**
 * Idempotent Booking Checkout Transaction:
 * 1. Validates unexpired holdToken.
 * 2. Checks idempotency: if booking with idempotencyKey already exists, returns it immediately without double charging.
 * 3. Finds or creates customer User inside Tenant.
 * 4. Executes payment via IPaymentGateway adapter.
 * 5. Atomically creates Booking, Payment, ClinicalEncounter, and marks SlotHold as released.
 */
export async function completeBookingAndPayment(input: CompleteBookingInput) {
  const {
    tenantId,
    holdToken,
    customerName,
    customerEmail,
    customerPhone,
    patientNotes,
    idempotencyKey,
    simulatePaymentFailure
  } = input;

  // 1. Check idempotency first
  const existingBooking = await prisma.booking.findUnique({
    where: { idempotencyKey },
    include: {
      payment: true,
      service: true,
      provider: { include: { user: true } },
      customer: true
    }
  });

  if (existingBooking) {
    return {
      success: true,
      isIdempotentReplay: true,
      bookingId: existingBooking.id,
      meetingRoomUrl: existingBooking.meetingRoomUrl,
      paymentRef: existingBooking.payment?.providerRef,
      booking: existingBooking
    };
  }

  // 2. Validate holdToken in PostgreSQL
  const now = new Date();
  const hold = await prisma.slotHold.findUnique({
    where: { holdToken },
    include: { service: true, provider: { include: { user: true } } }
  });

  if (!hold) {
    return { success: false, error: 'Invalid or missing slot hold token' };
  }

  if (hold.isReleased) {
    return { success: false, error: 'This slot hold has already been consumed or cancelled' };
  }

  if (hold.expiresAt.getTime() <= now.getTime()) {
    return { success: false, error: 'Slot hold expired. Please select the appointment time again.' };
  }

  // 3. Process payment through gateway adapter
  const paymentRes = await paymentGateway.charge(
    hold.service.price,
    hold.service.currency,
    idempotencyKey,
    simulatePaymentFailure
  );

  if (!paymentRes.success) {
    return {
      success: false,
      paymentFailed: true,
      error: paymentRes.error || 'Payment declined by gateway'
    };
  }

  // 4. Atomic PostgreSQL Transaction
  return await prisma.$transaction(async (tx) => {
    // Find or create customer
    let customer = await tx.user.findUnique({
      where: {
        tenantId_email: {
          tenantId,
          email: customerEmail
        }
      }
    });

    if (!customer) {
      customer = await tx.user.create({
        data: {
          tenantId,
          email: customerEmail,
          name: customerName,
          phone: customerPhone || null,
          role: 'CUSTOMER'
        }
      });
    }

    // Generate unique LiveKit meeting room URL
    const meetingRoomId = `oryn-${hold.tenantId}-${crypto.randomBytes(6).toString('hex')}`;
    const meetingRoomUrl = `https://meet.orynconsult.com/room/${meetingRoomId}`;

    // Create Confirmed Booking
    const booking = await tx.booking.create({
      data: {
        tenantId,
        customerId: customer.id,
        providerId: hold.providerId,
        serviceId: hold.serviceId,
        scheduledAt: hold.slotStart,
        endAt: hold.slotEnd,
        status: 'CONFIRMED',
        patientNotes,
        meetingRoomUrl,
        idempotencyKey
      }
    });

    // Create Payment record
    const payment = await tx.payment.create({
      data: {
        bookingId: booking.id,
        amount: hold.service.price,
        currency: hold.service.currency,
        status: 'PAID',
        gatewayName: 'MOCK_PAYMENT',
        providerRef: paymentRes.transactionRef,
        idempotencyKey
      }
    });

    // Create internal consultation encounter shell
    await tx.clinicalEncounter.create({
      data: {
        bookingId: booking.id,
        soapNotes: `Subjective: ${patientNotes}\nObjective: Pending consultation\nAssessment: Pending\nPlan: Virtual care consult scheduled`,
        doctorNotes: `Initial consultation booked via portal.`
      }
    });

    // Release the hold
    await tx.slotHold.update({
      where: { holdToken },
      data: { isReleased: true }
    });

    // Record audit log
    await tx.auditLog.create({
      data: {
        tenantId,
        actorId: customer.id,
        action: 'BOOKING_CONFIRMED',
        entityId: booking.id,
        metadata: JSON.stringify({ amount: hold.service.price, providerId: hold.providerId })
      }
    });

    return {
      success: true,
      bookingId: booking.id,
      meetingRoomUrl,
      paymentRef: payment.providerRef
    };
  });
}
