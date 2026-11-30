export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { postLedgerTransaction, createProviderPayout } from '@/lib/services/financialLedger';
import { prisma } from '@/lib/prisma';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, bookingId, tenantId, providerId, idempotencyKey } = body;

    if (action === 'post_ledger') {
      const tx = await postLedgerTransaction({ bookingId, idempotencyKey });
      return NextResponse.json({ success: true, transaction: tx });
    }

    if (action === 'create_payout') {
      const payout = await createProviderPayout({ tenantId, providerId, idempotencyKey });
      return NextResponse.json({ success: true, payout });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    const status = err.message.includes('NO_UNPAID_BALANCE') ? 400 : 500;
    return NextResponse.json({ error: err.message }, { status });
  }
}

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const tenantId = url.searchParams.get('tenantId');
    const providerId = url.searchParams.get('providerId');

    if (!tenantId) {
      return NextResponse.json({ error: 'tenantId is required' }, { status: 400 });
    }

    // Tenant-level Ledger summary
    const transactions = await prisma.ledgerTransaction.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' }
    });

    const totalGross = transactions.reduce((sum, t) => sum + t.grossAmount, 0);
    const totalPlatformFee = transactions.reduce((sum, t) => sum + t.platformFee, 0);
    const totalProviderNet = transactions.reduce((sum, t) => sum + t.providerNet, 0);

    let providerEarnings: any[] = [];
    let providerPayouts: any[] = [];

    if (providerId) {
      providerEarnings = await prisma.providerEarning.findMany({
        where: { tenantId, providerId },
        orderBy: { createdAt: 'desc' }
      });
      providerPayouts = await prisma.providerPayout.findMany({
        where: { tenantId, providerId },
        orderBy: { createdAt: 'desc' }
      });
    }

    return NextResponse.json({
      success: true,
      summary: {
        totalGross,
        totalPlatformFee,
        totalProviderNet,
        transactionCount: transactions.length,
        currency: 'AED'
      },
      transactions,
      providerEarnings,
      providerPayouts
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
