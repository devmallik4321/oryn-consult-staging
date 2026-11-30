export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { sendConsultationMessage, getConsultationMessages } from '@/lib/services/chatAndDocs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, senderId, content, attachmentUrl } = body;

    if (!bookingId || !senderId || !content) {
      return NextResponse.json({ error: 'bookingId, senderId, and content are required' }, { status: 400 });
    }

    const message = await sendConsultationMessage({
      bookingId,
      senderId,
      content,
      attachmentUrl
    });

    return NextResponse.json({ success: true, message });
  } catch (err: any) {
    const status = err.message.includes('UNAUTHORIZED') ? 403 : 500;
    return NextResponse.json({ error: err.message }, { status });
  }
}

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const bookingId = url.searchParams.get('bookingId');
    const userId = url.searchParams.get('userId');

    if (!bookingId || !userId) {
      return NextResponse.json({ error: 'bookingId and userId are required' }, { status: 400 });
    }

    const messages = await getConsultationMessages({ bookingId, userId });
    return NextResponse.json({ success: true, messages });
  } catch (err: any) {
    const status = err.message.includes('UNAUTHORIZED') ? 403 : 500;
    return NextResponse.json({ error: err.message }, { status });
  }
}
