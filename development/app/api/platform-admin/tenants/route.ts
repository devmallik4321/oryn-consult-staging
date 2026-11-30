export const dynamic = 'force-dynamic';

import { NextRequest, NextResponse } from 'next/server';
import { provisionTenant, resolveTenantByHostname, VERTICAL_REGISTRY } from '@/lib/services/verticalPlatform';
import { prisma } from '@/lib/prisma';
import { BusinessVertical, TenantStatus } from '@prisma/client';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const scope = url.searchParams.get('scope');

    if (scope === 'metrics') {
      // Super Admin Global Metrics
      const totalTenants = await prisma.tenant.count();
      const activeTenants = await prisma.tenant.count({ where: { status: TenantStatus.ACTIVE } });
      const suspendedTenants = await prisma.tenant.count({ where: { status: TenantStatus.SUSPENDED } });
      const totalProviders = await prisma.providerProfile.count();
      const totalCustomers = await prisma.user.count({ where: { role: 'CUSTOMER' } });
      const totalBookings = await prisma.booking.count();
      const completedBookings = await prisma.booking.count({ where: { status: 'COMPLETED' } });

      const ledger = await prisma.ledgerTransaction.findMany();
      const grossVolume = ledger.reduce((acc, t) => acc + t.grossAmount, 0);
      const platformRevenue = ledger.reduce((acc, t) => acc + t.platformFee, 0);
      const providerPayables = ledger.reduce((acc, t) => acc + t.providerNet, 0);

      const pendingPayouts = await prisma.providerPayout.count({ where: { status: 'PENDING' } });

      return NextResponse.json({
        success: true,
        metrics: {
          totalTenants,
          activeTenants,
          suspendedTenants,
          totalProviders,
          totalCustomers,
          totalBookings,
          completedBookings,
          grossVolume,
          platformRevenue,
          providerPayables,
          pendingPayouts,
          currency: 'AED'
        }
      });
    }

    if (scope === 'verticals') {
      return NextResponse.json({ success: true, verticals: VERTICAL_REGISTRY });
    }

    // List all tenants
    const tenants = await prisma.tenant.findMany({
      include: {
        branding: true,
        providerProfiles: true,
        serviceOfferings: true,
        commissionConfig: true
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ success: true, tenants });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { action, name, slug, vertical, adminEmail, adminName, primaryColor, tenantId, status, domain, hostname } = body;

    if (action === 'provision') {
      const result = await provisionTenant({
        name,
        slug,
        vertical: vertical as BusinessVertical,
        adminEmail,
        adminName,
        primaryColor
      });
      return NextResponse.json({ success: true, ...result });
    }

    if (action === 'update_status') {
      const updated = await prisma.tenant.update({
        where: { id: tenantId },
        data: { status: status as TenantStatus }
      });
      return NextResponse.json({ success: true, tenant: updated });
    }

    if (action === 'map_domain') {
      const mapping = await prisma.domainMapping.create({
        data: {
          tenantId,
          hostname,
          isVerified: true,
          sslStatus: 'ACTIVE'
        }
      });
      return NextResponse.json({ success: true, mapping });
    }

    return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
  } catch (err: any) {
    const statusCode = err.message.includes('CONFLICT') ? 409 : 500;
    return NextResponse.json({ error: err.message }, { status: statusCode });
  }
}
