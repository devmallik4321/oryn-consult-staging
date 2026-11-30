import { prisma } from '@/lib/prisma';

export async function getAllTenants() {
  const tenants = await prisma.tenant.findMany({
    include: {
      providerProfiles: {
        include: {
          user: true,
          serviceOfferings: true
        }
      }
    }
  });

  return tenants.map(t => ({
    id: t.id,
    slug: t.slug,
    name: t.name,
    category: t.category,
    primaryColor: t.primaryColor,
    domain: t.domain,
    providers: t.providerProfiles.map(p => ({
      id: p.id,
      userId: p.userId,
      userName: p.user.name,
      userEmail: p.user.email,
      role: p.user.role,
      title: p.title,
      specialization: p.specialization,
      licenseNumber: p.licenseNumber,
      bio: p.bio,
      experienceYears: p.experienceYears,
      rating: p.rating,
      reviewCount: p.reviewCount,
      isAvailable: p.isAvailable,
      services: p.serviceOfferings.map(s => ({
        id: s.id,
        name: s.name,
        description: s.description,
        durationMin: s.durationMin,
        price: s.price,
        currency: s.currency,
        format: s.format
      }))
    }))
  }));
}

export async function getTenantBySlug(slug: string) {
  const t = await prisma.tenant.findUnique({
    where: { slug },
    include: {
      providerProfiles: {
        include: {
          user: true,
          serviceOfferings: true
        }
      }
    }
  });

  if (!t) return undefined;

  return {
    id: t.id,
    slug: t.slug,
    name: t.name,
    category: t.category,
    primaryColor: t.primaryColor,
    domain: t.domain,
    providers: t.providerProfiles.map(p => ({
      id: p.id,
      userId: p.userId,
      userName: p.user.name,
      userEmail: p.user.email,
      role: p.user.role,
      title: p.title,
      specialization: p.specialization,
      licenseNumber: p.licenseNumber,
      bio: p.bio,
      experienceYears: p.experienceYears,
      rating: p.rating,
      reviewCount: p.reviewCount,
      isAvailable: p.isAvailable,
      services: p.serviceOfferings.map(s => ({
        id: s.id,
        name: s.name,
        description: s.description,
        durationMin: s.durationMin,
        price: s.price,
        currency: s.currency,
        format: s.format
      }))
    }))
  };
}

export async function getAllProviders() {
  const providers = await prisma.providerProfile.findMany({
    include: {
      user: true,
      tenant: true,
      serviceOfferings: true
    }
  });

  return providers.map(p => ({
    provider: {
      id: p.id,
      userId: p.userId,
      userName: p.user.name,
      userEmail: p.user.email,
      role: p.user.role,
      title: p.title,
      specialization: p.specialization,
      licenseNumber: p.licenseNumber,
      bio: p.bio,
      experienceYears: p.experienceYears,
      rating: p.rating,
      reviewCount: p.reviewCount,
      isAvailable: p.isAvailable,
      services: p.serviceOfferings.map(s => ({
        id: s.id,
        name: s.name,
        description: s.description,
        durationMin: s.durationMin,
        price: s.price,
        currency: s.currency,
        format: s.format
      }))
    },
    tenant: p.tenant
  }));
}

export async function getProviderById(id: string) {
  const p = await prisma.providerProfile.findUnique({
    where: { id },
    include: {
      user: true,
      tenant: true,
      serviceOfferings: true
    }
  });

  if (!p) return undefined;

  return {
    provider: {
      id: p.id,
      userId: p.userId,
      userName: p.user.name,
      userEmail: p.user.email,
      role: p.user.role,
      title: p.title,
      specialization: p.specialization,
      licenseNumber: p.licenseNumber,
      bio: p.bio,
      experienceYears: p.experienceYears,
      rating: p.rating,
      reviewCount: p.reviewCount,
      isAvailable: p.isAvailable,
      services: p.serviceOfferings.map(s => ({
        id: s.id,
        name: s.name,
        description: s.description,
        durationMin: s.durationMin,
        price: s.price,
        currency: s.currency,
        format: s.format
      }))
    },
    tenant: p.tenant
  };
}

export async function getAllBookings() {
  const bookings = await prisma.booking.findMany({
    orderBy: { scheduledAt: 'desc' },
    include: {
      customer: true,
      provider: { include: { user: true } },
      service: true,
      payment: true
    }
  });

  return bookings.map(b => ({
    id: b.id,
    tenantId: b.tenantId,
    customerId: b.customerId,
    customerName: b.customer.name,
    customerEmail: b.customer.email,
    providerId: b.providerId,
    providerName: b.provider.user.name,
    providerSpecialty: b.provider.specialization,
    serviceId: b.serviceId,
    serviceName: b.service.name,
    scheduledAt: b.scheduledAt.toISOString(),
    endAt: b.endAt.toISOString(),
    status: b.status,
    paymentStatus: b.payment?.status || 'PENDING',
    amount: b.payment?.amount || b.service.price,
    currency: b.payment?.currency || b.service.currency,
    meetingRoomUrl: b.meetingRoomUrl || `https://meet.orynconsult.com/room/${b.id}`,
    patientNotes: b.patientNotes || ''
  }));
}

export async function getBookingsByCustomer(email: string) {
  const all = await getAllBookings();
  return all.filter(b => b.customerEmail === email);
}
