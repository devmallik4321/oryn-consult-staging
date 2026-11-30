export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { saveConsultationDocument, getConsultationDocuments } from '@/lib/services/chatAndDocs';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, uploadedById, fileName, fileSize, mimeType, storagePath } = body;

    if (!bookingId || !uploadedById || !fileName) {
      return NextResponse.json({ error: 'bookingId, uploadedById, and fileName are required' }, { status: 400 });
    }

    // MIME type check
    const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'text/plain'];
    if (!allowed.includes(mimeType)) {
      return NextResponse.json({ error: 'Invalid file type. Allowed: PDF, JPG, PNG, TXT' }, { status: 400 });
    }

    // Max 10MB
    if (fileSize > 10 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size exceeds 10MB limit' }, { status: 400 });
    }

    const doc = await saveConsultationDocument({
      bookingId,
      uploadedById,
      fileName,
      fileSize,
      mimeType,
      storagePath: storagePath || `/vault/docs/${fileName}`
    });

    return NextResponse.json({ success: true, document: doc });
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

    const documents = await getConsultationDocuments({ bookingId, userId });
    return NextResponse.json({ success: true, documents });
  } catch (err: any) {
    const status = err.message.includes('UNAUTHORIZED') ? 403 : 500;
    return NextResponse.json({ error: err.message }, { status });
  }
}
