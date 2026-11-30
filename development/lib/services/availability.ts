import { prisma } from '@/lib/prisma';
import crypto from 'crypto';

export interface CalculatedSlot {
  slotStart: string; // ISO UTC
  slotEnd: string;   // ISO UTC
  displayTime: string;
  isAvailable: boolean;
}

/**
 * Calculates dynamic availability slots for a given provider, service, and date.
 * Combines:
 * - Provider's configured weekly AvailabilityRule
 * - Service duration + buffer times
 * - Existing Confirmed/Pending bookings in PostgreSQL
 * - Active 10-minute temporary SlotHolds in PostgreSQL
 */
export async function getProviderAvailability(
  providerId: string,
  serviceId: string,
  dateStr: string // YYYY-MM-DD
): Promise<{ date: string; slots: CalculatedSlot[] }> {
  const service = await prisma.serviceOffering.findUnique({
    where: { id: serviceId }
  });
  if (!service) throw new Error('Service offering not found');

  const targetDate = new Date(`${dateStr}T00:00:00.000Z`);
  const dayOfWeek = targetDate.getUTCDay();

  // Find matching availability rule for this day of week
  const rule = await prisma.availabilityRule.findFirst({
    where: {
      providerId,
      dayOfWeek
    }
  });

  if (!rule) {
    return { date: dateStr, slots: [] };
  }

  // Parse start and end hours (e.g. "09:00" to "17:00")
  const [startH, startM] = rule.startTime.split(':').map(Number);
  const [endH, endM] = rule.endTime.split(':').map(Number);

  const dayStart = new Date(targetDate);
  dayStart.setUTCHours(startH, startM, 0, 0);

  const dayEnd = new Date(targetDate);
  dayEnd.setUTCHours(endH, endM, 0, 0);

  // Fetch active bookings on that day
  const bookings = await prisma.booking.findMany({
    where: {
      providerId,
      status: { in: ['CONFIRMED', 'PENDING_PAYMENT', 'IN_PROGRESS'] },
      scheduledAt: { gte: dayStart },
      endAt: { lte: dayEnd }
    }
  });

  // Fetch active unexpired holds on that day
  const now = new Date();
  const activeHolds = await prisma.slotHold.findMany({
    where: {
      providerId,
      isReleased: false,
      expiresAt: { gt: now },
      slotStart: { gte: dayStart },
      slotEnd: { lte: dayEnd }
    }
  });

  const durationMs = service.durationMin * 60 * 1000;
  const bufferMs = (service.bufferBeforeMin + service.bufferAfterMin) * 60 * 1000;
  const stepMs = durationMs + bufferMs;

  const slots: CalculatedSlot[] = [];
  let cursor = new Date(dayStart);

  while (cursor.getTime() + durationMs <= dayEnd.getTime()) {
    const slotStart = new Date(cursor);
    const slotEnd = new Date(cursor.getTime() + durationMs);

    // Overlap condition: existing.start < requested.end AND existing.end > requested.start
    const hasBookingOverlap = bookings.some(b => 
      b.scheduledAt.getTime() < slotEnd.getTime() && b.endAt.getTime() > slotStart.getTime()
    );

    const hasHoldOverlap = activeHolds.some(h => 
      h.slotStart.getTime() < slotEnd.getTime() && h.slotEnd.getTime() > slotStart.getTime()
    );

    const isAvailable = !hasBookingOverlap && !hasHoldOverlap && slotStart.getTime() > now.getTime();

    // Format display time
    const h = slotStart.getUTCHours().toString().padStart(2, '0');
    const m = slotStart.getUTCMinutes().toString().padStart(2, '0');

    slots.push({
      slotStart: slotStart.toISOString(),
      slotEnd: slotEnd.toISOString(),
      displayTime: `${h}:${m} UTC`,
      isAvailable
    });

    cursor = new Date(cursor.getTime() + stepMs);
  }

  return { date: dateStr, slots };
}

/**
 * Concurrency Protected 10-Minute Temporary Slot Reservation
 * Employs PostgreSQL Transaction with explicit overlap check:
 * (slotStart < requestedEnd AND slotEnd > requestedStart)
 */
export async function createTemporarySlotHold(
  tenantId: string,
  providerId: string,
  serviceId: string,
  slotStartStr: string,
  slotEndStr: string
): Promise<{ success: boolean; holdToken?: string; expiresAt?: string; error?: string }> {
  const slotStart = new Date(slotStartStr);
  const slotEnd = new Date(slotEndStr);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 10 * 60 * 1000); // 10 minutes expiry

  try {
    // Validate tenant ownership of provider and service
    const [provider, service] = await Promise.all([
      prisma.providerProfile.findFirst({
        where: { id: providerId, tenantId }
      }),
      prisma.serviceOffering.findFirst({
        where: { id: serviceId, tenantId }
      })
    ]);

    if (!provider || !service) {
      return { success: false, error: 'Provider or service not found within specified tenant' };
    }

    return await prisma.$transaction(async (tx) => {
      // 1. Check existing confirmed bookings overlap
      const existingBooking = await tx.booking.findFirst({
        where: {
          providerId,
          status: { in: ['CONFIRMED', 'PENDING_PAYMENT', 'IN_PROGRESS'] },
          scheduledAt: { lt: slotEnd },
          endAt: { gt: slotStart }
        }
      });

      if (existingBooking) {
        return { success: false, error: 'Slot is already booked by another customer' };
      }

      // 2. Check active slot holds overlap
      const existingHold = await tx.slotHold.findFirst({
        where: {
          providerId,
          isReleased: false,
          expiresAt: { gt: now },
          slotStart: { lt: slotEnd },
          slotEnd: { gt: slotStart }
        }
      });

      if (existingHold) {
        return { success: false, error: 'Slot is currently on hold by another customer' };
      }

      // 3. Atomically create SlotHold
      const holdToken = `hold_${crypto.randomBytes(16).toString('hex')}`;
      const newHold = await tx.slotHold.create({
        data: {
          tenantId,
          providerId,
          serviceId,
          slotStart,
          slotEnd,
          holdToken,
          expiresAt,
          isReleased: false
        }
      });

      return {
        success: true,
        holdToken: newHold.holdToken,
        expiresAt: newHold.expiresAt.toISOString()
      };
    });
  } catch (err: any) {
    return { success: false, error: err.message || 'Concurrency lock failed' };
  }
}

/**
 * Release an active hold prematurely (e.g. user cancels checkout)
 */
export async function releaseSlotHold(holdToken: string): Promise<boolean> {
  const hold = await prisma.slotHold.findUnique({
    where: { holdToken }
  });
  if (!hold) return false;

  await prisma.slotHold.update({
    where: { holdToken },
    data: { isReleased: true }
  });
  return true;
}
