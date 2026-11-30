export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { joinConsultation, updateSessionLifecycle } from '@/lib/services/consultation';
import { Role, SessionState } from '@prisma/client';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { bookingId, userId, userRole, action, targetState } = body;

    if (!bookingId || !userId) {
      return NextResponse.json({ error: 'bookingId and userId are required' }, { status: 400 });
    }

    if (action === 'update_state') {
      const updated = await updateSessionLifecycle({
        bookingId,
        providerUserId: userId,
        targetState: targetState as SessionState
      });
      return NextResponse.json({ success: true, session: updated });
    }

    // Directive #012 Server-Side Video Gate Enforcement
    const videoEnabled = process.env.ENABLE_VIDEO_GATEWAY === 'true';
    if (!videoEnabled) {
      return NextResponse.json(
        { error: 'VIDEO_GATEWAY_DISABLED: Video consultation is gated. Voice/in-person consultation active.' },
        { status: 403 }
      );
    }

    // Default: Join consultation
    const joinResult = await joinConsultation({
      bookingId,
      userId,
      userRole: (userRole || 'CUSTOMER') as Role
    });

    return NextResponse.json({ success: true, ...joinResult });
  } catch (err: any) {
    const status = err.message.includes('UNAUTHORIZED') || err.message.includes('FORBIDDEN') ? 403 : 500;
    return NextResponse.json({ error: err.message }, { status });
  }
}
