export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { postSignal, getSignals } from '@/lib/services/videoProvider';

export async function POST(req: NextRequest) {
  try {
    // Directive #012 Server-Side Video Gate Enforcement
    const videoEnabled = process.env.ENABLE_VIDEO_GATEWAY === 'true';
    if (!videoEnabled) {
      return NextResponse.json(
        { error: 'VIDEO_GATEWAY_DISABLED: Real-time video consultation is disabled for commercial pilot pending TDRA Coturn/TLS relay activation.' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const { roomName, from, to, type, payload } = body;

    if (!roomName || !from || !type) {
      return NextResponse.json({ error: 'roomName, from, and type are required' }, { status: 400 });
    }

    const message = postSignal(roomName, { from, to, type, payload });
    return NextResponse.json({ success: true, message });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    // Directive #012 Server-Side Video Gate Enforcement
    const videoEnabled = process.env.ENABLE_VIDEO_GATEWAY === 'true';
    if (!videoEnabled) {
      return NextResponse.json(
        { error: 'VIDEO_GATEWAY_DISABLED: Real-time video consultation is disabled for commercial pilot pending TDRA Coturn/TLS relay activation.' },
        { status: 403 }
      );
    }

    const url = new URL(req.url);
    const roomName = url.searchParams.get('roomName');
    const since = parseInt(url.searchParams.get('since') || '0', 10);
    const participantId = url.searchParams.get('participantId') || undefined;

    if (!roomName) {
      return NextResponse.json({ error: 'roomName is required' }, { status: 400 });
    }

    const signals = getSignals(roomName, since, participantId);
    return NextResponse.json({ success: true, signals });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
