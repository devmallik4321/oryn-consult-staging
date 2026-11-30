import { prisma } from '../prisma';
import { PayoutStatus, EarningState } from '@prisma/client';

export interface CommissionCalculation {
  grossAmount: number;
  platformRatePct: number;
  platformFee: number;
  processingFee: number;
  providerNet: number;
  currency: string;
}

export function computeCommission(
  grossAmount: number,
  platformRatePct: number = 15.0,
  processingFeeFixed: number = 5.0,
  currency: string = 'AED'
): CommissionCalculation {
  const platformFee = Math.round((grossAmount * (platformRatePct / 100)) * 100) / 100;
  const processingFee = Math.round(processingFeeFixed * 100) / 100;
  const providerNet = Math.round((grossAmount - platformFee - processingFee) * 100) / 100;

  return {
    grossAmount,
    platformRatePct,
    platformFee,
    processingFee,
    providerNet,
    currency
  };
}

export async function postLedgerTransaction(params: {
  bookingId: string;
  idempotencyKey: string;
}) {
  const booking = await prisma.booking.findUnique({
    where: { id: params.bookingId },
    include: {
      tenant: { include: { commissionConfig: true } },
      service: true,
      ledgerTransaction: true
    }
  });

  if (!booking) throw new Error('Booking not found');

  if (booking.ledgerTransaction) {
    return booking.ledgerTransaction;
  }

  const config = booking.tenant.commissionConfig;
  const ratePct = config ? config.platformRatePct : 15.0;
  const fixedFee = config ? config.processingFeeFixed : 5.0;

  const calc = computeCommission(booking.service.price, ratePct, fixedFee, booking.service.currency);

  const tx = await prisma.ledgerTransaction.create({
    data: {
      tenantId: booking.tenantId,
      bookingId: booking.id,
      grossAmount: calc.grossAmount,
      platformFee: calc.platformFee,
      processingFee: calc.processingFee,
      providerNet: calc.providerNet,
      currency: calc.currency,
      idempotencyKey: params.idempotencyKey,
      calculationLog: JSON.stringify(calc)
    }
  });

  // Credit provider earnings into AVAILABLE state
  await prisma.providerEarning.create({
    data: {
      tenantId: booking.tenantId,
      providerId: booking.providerId,
      bookingId: booking.id,
      amount: calc.providerNet,
      currency: calc.currency,
      earningState: EarningState.AVAILABLE,
      isPaidOut: false
    }
  });

  return tx;
}

// Stage 1: Payout Request / Approval -> RESERVED_FOR_PAYOUT
export async function createProviderPayout(params: {
  tenantId: string;
  providerId: string;
  idempotencyKey: string;
}) {
  const availableEarnings = await prisma.providerEarning.findMany({
    where: {
      tenantId: params.tenantId,
      providerId: params.providerId,
      earningState: EarningState.AVAILABLE
    }
  });

  if (availableEarnings.length === 0) {
    throw new Error('NO_UNPAID_BALANCE: No eligible available balance for payout.');
  }

  const totalPayout = availableEarnings.reduce((acc, curr) => acc + curr.amount, 0);
  const roundedTotal = Math.round(totalPayout * 100) / 100;
  const refNo = `PAY-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;

  const payout = await prisma.providerPayout.create({
    data: {
      tenantId: params.tenantId,
      providerId: params.providerId,
      referenceNo: refNo,
      amount: roundedTotal,
      currency: 'AED',
      status: PayoutStatus.APPROVED,
      approvedAt: new Date(),
      idempotencyKey: params.idempotencyKey
    }
  });

  // Correct Lifecycle: Transition from AVAILABLE to RESERVED_FOR_PAYOUT (Not yet PAID!)
  const earningIds = availableEarnings.map(e => e.id);
  await prisma.providerEarning.updateMany({
    where: { id: { in: earningIds } },
    data: {
      earningState: EarningState.RESERVED_FOR_PAYOUT,
      isPaidOut: false,
      payoutId: payout.id
    }
  });

  return payout;
}

// Stage 2: Finalize Payout Completion or Reversal
export async function completePayout(params: {
  payoutId: string;
  status: 'PAID' | 'FAILED';
}) {
  const payout = await prisma.providerPayout.findUnique({
    where: { id: params.payoutId }
  });

  if (!payout) throw new Error('Payout not found');

  if (params.status === 'PAID') {
    const updated = await prisma.providerPayout.update({
      where: { id: payout.id },
      data: {
        status: PayoutStatus.PAID,
        paidAt: new Date()
      }
    });

    // Mark earnings as officially PAID
    await prisma.providerEarning.updateMany({
      where: { payoutId: payout.id },
      data: {
        earningState: EarningState.PAID,
        isPaidOut: true
      }
    });

    return updated;
  } else {
    // If failed, release reserved balances back to AVAILABLE
    const updated = await prisma.providerPayout.update({
      where: { id: payout.id },
      data: { status: PayoutStatus.FAILED }
    });

    await prisma.providerEarning.updateMany({
      where: { payoutId: payout.id },
      data: {
        earningState: EarningState.RELEASED_AFTER_FAILURE,
        payoutId: null
      }
    });

    return updated;
  }
}
