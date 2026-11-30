export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { createTemporarySlotHold, releaseSlotHold } from '@/lib/services/availability';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tenantId, providerId, serviceId, slotStart, slotEnd } = body;

    if (!tenantId || !providerId || !serviceId || !slotStart || !slotEnd) {
      return NextResponse.json(
        { error: 'Missing required parameters for slot reservation' },
        { status: 400 }
      );
    }

    const result = await createTemporarySlotHold(
      tenantId,
      providerId,
      serviceId,
      slotStart,
      slotEnd
    );

    if (!result.success) {
      const status = result.error?.includes('not found') ? 404 : 409;
      return NextResponse.json({ error: result.error }, { status });
    }

    return NextResponse.json(result, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const holdToken = searchParams.get('holdToken');

    if (!holdToken) {
      return NextResponse.json({ error: 'Missing holdToken' }, { status: 400 });
    }

    const released = await releaseSlotHold(holdToken);
    return NextResponse.json({ success: released });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
