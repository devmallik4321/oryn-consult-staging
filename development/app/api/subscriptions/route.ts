export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { checkTenantEntitlement } from '@/lib/services/entitlementEngine';
import { prisma } from '@/lib/prisma';
import { SubscriptionStatus } from '@prisma/client';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const tenantId = url.searchParams.get('tenantId');
    const scope = url.searchParams.get('scope');

    if (scope === 'plans') {
      const plans = await prisma.saaSPlan.findMany({
        where: { isActive: true },
        orderBy: { monthlyPrice: 'asc' }
      });
      return NextResponse.json({ success: true, plans });
    }

    if (!tenantId) {
      return NextResponse.json({ error: 'tenantId is required' }, { status: 400 });
    }

    const tenant = await prisma.tenant.findUnique({
      where: { id: tenantId },
      include: {
        subscription: { include: { plan: true } },
        providerProfiles: true
      }
    });

    if (!tenant) return NextResponse.json({ error: 'Tenant not found' }, { status: 404 });

    // Compute entitlement checks
    const providerEntitlement = await checkTenantEntitlement({ tenantId, action: 'ADD_PROVIDER' });
    const bookingEntitlement = await checkTenantEntitlement({ tenantId, action: 'CREATE_BOOKING' });
    const domainEntitlement = await checkTenantEntitlement({ tenantId, action: 'CUSTOM_DOMAIN' });

    return NextResponse.json({
      success: true,
      subscription: tenant.subscription,
      entitlements: {
        providerSeats: providerEntitlement,
        monthlyBookings: bookingEntitlement,
        customDomain: domainEntitlement
      }
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, tenantId, planCode, billingCycle, eventType, stripeSubId } = body;

    if (action === 'assign_plan') {
      const plan = await prisma.saaSPlan.findUnique({ where: { code: planCode } });
      if (!plan) return NextResponse.json({ error: `Plan code ${planCode} not found` }, { status: 404 });

      const cycle = billingCycle || 'MONTHLY';
      const days = cycle === 'ANNUAL' ? 365 : 30;
      const periodEnd = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

      const sub = await prisma.tenantSubscription.upsert({
        where: { tenantId },
        update: {
          planId: plan.id,
          billingCycle: cycle,
          status: SubscriptionStatus.ACTIVE,
          currentPeriodEnd: periodEnd
        },
        create: {
          tenantId,
          planId: plan.id,
          billingCycle: cycle,
          status: SubscriptionStatus.ACTIVE,
          currentPeriodEnd: periodEnd
        },
        include: { plan: true }
      });

      return NextResponse.json({ success: true, subscription: sub });
    }

    if (action === 'webhook') {
      // Mock Recurring Billing Webhook Ingestion (e.g., Stripe/Paddle)
      if (eventType === 'invoice.payment_succeeded' && tenantId) {
        const sub = await prisma.tenantSubscription.update({
          where: { tenantId },
          data: {
            status: SubscriptionStatus.ACTIVE,
            currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
          }
        });
        return NextResponse.json({ success: true, processedEvent: eventType, sub });
      }

      if (eventType === 'invoice.payment_failed' && tenantId) {
        const sub = await prisma.tenantSubscription.update({
          where: { tenantId },
          data: { status: SubscriptionStatus.PAST_DUE }
        });
        return NextResponse.json({ success: true, processedEvent: eventType, sub });
      }

      return NextResponse.json({ success: true, ignored: true });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
