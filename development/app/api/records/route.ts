export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { releaseMedicalRecordToPatient, getPatientMedicalRecord } from '@/lib/services/medicalRecords';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, providerUserId, action } = body;

    if (!bookingId || !providerUserId) {
      return NextResponse.json({ error: 'bookingId and providerUserId are required' }, { status: 400 });
    }

    if (action === 'release') {
      const result = await releaseMedicalRecordToPatient({ bookingId, providerUserId });
      return NextResponse.json({ success: true, ...result });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    const status = err.message.includes('FORBIDDEN') ? 403 : err.message.includes('PRECONDITION') ? 412 : 500;
    return NextResponse.json({ error: err.message }, { status });
  }
}

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const bookingId = url.searchParams.get('bookingId');
    const customerId = url.searchParams.get('customerId');

    if (!bookingId || !customerId) {
      return NextResponse.json({ error: 'bookingId and customerId are required' }, { status: 400 });
    }

    const record = await getPatientMedicalRecord({ bookingId, customerId });
    return NextResponse.json({ success: true, record });
  } catch (err: any) {
    const status = err.message.includes('UNAUTHORIZED') ? 403 : 500;
    return NextResponse.json({ error: err.message }, { status });
  }
}
