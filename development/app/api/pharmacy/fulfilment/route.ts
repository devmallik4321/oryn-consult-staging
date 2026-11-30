export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { createFulfilmentRequest, updateFulfilmentStatus } from '@/lib/services/pharmacyWorkflow';
import { prisma } from '@/lib/prisma';
import { FulfilmentStatus } from '@prisma/client';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, tenantId, prescriptionId, pharmacyId, patientAddress, patientPhone, notes, fulfilmentId, newStatus } = body;

    if (action === 'create') {
      const order = await createFulfilmentRequest({
        tenantId,
        prescriptionId,
        pharmacyId,
        patientAddress,
        patientPhone,
        notes
      });
      return NextResponse.json({ success: true, order });
    }

    if (action === 'update_status') {
      const updated = await updateFulfilmentStatus({
        fulfilmentId,
        tenantId,
        newStatus: newStatus as FulfilmentStatus,
        note: notes
      });
      return NextResponse.json({ success: true, updated });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    const status = err.message.includes('PRECONDITION') ? 412 : err.message.includes('UNAUTHORIZED') ? 403 : 500;
    return NextResponse.json({ error: err.message }, { status });
  }
}

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const tenantId = url.searchParams.get('tenantId');

    if (!tenantId) {
      return NextResponse.json({ error: 'tenantId is required' }, { status: 400 });
    }

    const fulfilments = await prisma.pharmacyFulfilment.findMany({
      where: { tenantId },
      include: {
        pharmacy: true,
        prescription: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ success: true, fulfilments });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
