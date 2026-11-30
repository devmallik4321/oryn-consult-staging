export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { saveSOAPNotes, createOrUpdatePrescription } from '@/lib/services/clinicalWorkspace';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, bookingId, providerUserId, soap, finalize, patientName, medications, notes, sign } = body;

    if (!bookingId || !providerUserId) {
      return NextResponse.json({ error: 'bookingId and providerUserId are required' }, { status: 400 });
    }

    if (action === 'soap') {
      const encounter = await saveSOAPNotes({
        bookingId,
        providerUserId,
        soap,
        finalize
      });
      return NextResponse.json({ success: true, encounter });
    }

    if (action === 'prescription') {
      const prescription = await createOrUpdatePrescription({
        bookingId,
        providerUserId,
        patientName: patientName || 'Patient',
        medications: medications || [],
        notes,
        sign
      });
      return NextResponse.json({ success: true, prescription });
    }

    return NextResponse.json({ error: 'Invalid action. Expected "soap" or "prescription"' }, { status: 400 });
  } catch (err: any) {
    const status = err.message.includes('FORBIDDEN') ? 403 : 500;
    return NextResponse.json({ error: err.message }, { status });
  }
}
