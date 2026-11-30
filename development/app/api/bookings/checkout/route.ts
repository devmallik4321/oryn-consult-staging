export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { completeBookingAndPayment } from '@/lib/services/booking';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      tenantId,
      holdToken,
      customerName,
      customerEmail,
      customerPhone,
      patientNotes,
      idempotencyKey,
      simulatePaymentFailure
    } = body;

    if (!tenantId || !holdToken || !customerName || !customerEmail || !idempotencyKey) {
      return NextResponse.json(
        { error: 'Missing mandatory checkout fields' },
        { status: 400 }
      );
    }

    const result = await completeBookingAndPayment({
      tenantId,
      holdToken,
      customerName,
      customerEmail,
      customerPhone,
      patientNotes: patientNotes || 'Routine consultation',
      idempotencyKey,
      simulatePaymentFailure: !!simulatePaymentFailure
    });

    if (!result.success) {
      const isPayFail = (result as any).paymentFailed;
      const statusCode = isPayFail ? 402 : 409;
      return NextResponse.json({ error: (result as any).error }, { status: statusCode });
    }

    return NextResponse.json(result, { status: 200 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
