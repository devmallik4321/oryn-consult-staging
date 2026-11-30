export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { getProviderAvailability } from '@/lib/services/availability';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const providerId = searchParams.get('providerId');
    const serviceId = searchParams.get('serviceId');
    const dateStr = searchParams.get('date');

    if (!providerId || !serviceId || !dateStr) {
      return NextResponse.json(
        { error: 'Missing required query parameters: providerId, serviceId, date' },
        { status: 400 }
      );
    }

    const data = await getProviderAvailability(providerId, serviceId, dateStr);
    return NextResponse.json(data);
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Failed to fetch availability' },
      { status: 500 }
    );
  }
}
