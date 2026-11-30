import { prisma } from '../prisma';
import { SubscriptionStatus } from '@prisma/client';

export interface EntitlementCheckResult {
  allowed: boolean;
  reason?: string;
  currentUsage?: number;
  limit?: number;
  planName?: string;
  upgradeRequired?: boolean;
}

export async function checkTenantEntitlement(params: {
  tenantId: string;
  action: 'ADD_PROVIDER' | 'CREATE_BOOKING' | 'CUSTOM_DOMAIN' | 'WHITE_LABEL' | 'STORAGE_UPLOAD';
  requestedPayload?: any;
}): Promise<EntitlementCheckResult> {
  const tenant = await prisma.tenant.findUnique({
    where: { id: params.tenantId },
    include: {
      subscription: { include: { plan: true } }
    }
  });

  if (!tenant) return { allowed: false, reason: 'Tenant does not exist' };

  // If no subscription assigned, provide default Starter entitlements
  const plan = tenant.subscription?.plan || {
    name: 'Starter Plan (Default)',
    code: 'STARTER',
    maxProviders: 1,
    maxBookingsPerMonth: 50,
    storageAllowanceMb: 500,
    allowWhiteLabel: false,
    allowCustomDomain: false
  };

  const subStatus = tenant.subscription?.status || SubscriptionStatus.ACTIVE;
  if (subStatus === SubscriptionStatus.SUSPENDED || subStatus === SubscriptionStatus.EXPIRED) {
    return {
      allowed: false,
      reason: `Tenant subscription is ${subStatus}. Service access temporarily restricted.`,
      upgradeRequired: true
    };
  }

  // 1. ADD_PROVIDER entitlement
  if (params.action === 'ADD_PROVIDER') {
    const currentProviders = await prisma.providerProfile.count({ where: { tenantId: params.tenantId } });
    if (currentProviders >= plan.maxProviders) {
      return {
        allowed: false,
        reason: `PLAN_LIMIT_REACHED: Your ${plan.name} allows up to ${plan.maxProviders} provider seats. You currently have ${currentProviders}.`,
        currentUsage: currentProviders,
        limit: plan.maxProviders,
        planName: plan.name,
        upgradeRequired: true
      };
    }
    return { allowed: true, currentUsage: currentProviders, limit: plan.maxProviders };
  }

  // 2. CREATE_BOOKING entitlement
  if (params.action === 'CREATE_BOOKING') {
    // Current month start
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthBookings = await prisma.booking.count({
      where: {
        tenantId: params.tenantId,
        createdAt: { gte: monthStart },
        status: { notIn: ['CANCELLED', 'DRAFT'] }
      }
    });

    if (monthBookings >= plan.maxBookingsPerMonth) {
      return {
        allowed: false,
        reason: `MONTHLY_QUOTA_EXCEEDED: Your ${plan.name} allows up to ${plan.maxBookingsPerMonth} bookings/month. You have reached ${monthBookings}.`,
        currentUsage: monthBookings,
        limit: plan.maxBookingsPerMonth,
        planName: plan.name,
        upgradeRequired: true
      };
    }
    return { allowed: true, currentUsage: monthBookings, limit: plan.maxBookingsPerMonth };
  }

  // 3. CUSTOM_DOMAIN entitlement
  if (params.action === 'CUSTOM_DOMAIN') {
    if (!plan.allowCustomDomain) {
      return {
        allowed: false,
        reason: `FEATURE_NOT_IN_PLAN: Custom domain mapping requires Professional or Enterprise tier.`,
        planName: plan.name,
        upgradeRequired: true
      };
    }
    return { allowed: true };
  }

  // 4. WHITE_LABEL entitlement
  if (params.action === 'WHITE_LABEL') {
    if (!plan.allowWhiteLabel) {
      return {
        allowed: false,
        reason: `FEATURE_NOT_IN_PLAN: Custom white-label theming is not included in ${plan.name}.`,
        planName: plan.name,
        upgradeRequired: true
      };
    }
    return { allowed: true };
  }

  return { allowed: true };
}
