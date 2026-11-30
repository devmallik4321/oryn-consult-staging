import { prisma } from '../prisma';
import { BusinessVertical, TenantStatus } from '@prisma/client';

export interface VerticalConfig {
  vertical: BusinessVertical;
  providerTitleSingular: string;
  providerTitlePlural: string;
  serviceEntityName: string;
  encounterRecordName: string;
  intakeDocumentLabel: string;
  defaultServices: Array<{
    name: string;
    description: string;
    durationMin: number;
    price: number;
  }>;
}

export const VERTICAL_REGISTRY: Record<BusinessVertical, VerticalConfig> = {
  HEALTHCARE: {
    vertical: BusinessVertical.HEALTHCARE,
    providerTitleSingular: 'Doctor',
    providerTitlePlural: 'Doctors',
    serviceEntityName: 'Clinical Consultation',
    encounterRecordName: 'Clinical SOAP Note & Prescription',
    intakeDocumentLabel: 'Medical History & Lab Results',
    defaultServices: [
      { name: 'Initial Doctor Consultation', description: 'Comprehensive clinical evaluation and treatment plan', durationMin: 30, price: 350 },
      { name: 'Follow-Up Medical Review', description: 'Review progress, test results, and prescription refill', durationMin: 20, price: 200 }
    ]
  },
  LEGAL: {
    vertical: BusinessVertical.LEGAL,
    providerTitleSingular: 'Attorney',
    providerTitlePlural: 'Attorneys & Counsel',
    serviceEntityName: 'Legal Advisory Session',
    encounterRecordName: 'Case Assessment & Retainer Advice',
    intakeDocumentLabel: 'Contracts & Case Briefs',
    defaultServices: [
      { name: 'Corporate Legal Advisory', description: 'Contract review, corporate structuring, and regulatory advice', durationMin: 45, price: 750 },
      { name: 'Employment & Dispute Advisory', description: 'Employment law and commercial dispute consultation', durationMin: 30, price: 500 }
    ]
  },
  CONSULTING: {
    vertical: BusinessVertical.CONSULTING,
    providerTitleSingular: 'Management Consultant',
    providerTitlePlural: 'Senior Advisors & Partners',
    serviceEntityName: 'Executive Advisory Session',
    encounterRecordName: 'Strategy Blueprint & Deliverables',
    intakeDocumentLabel: 'Pitch Decks & Business Metrics',
    defaultServices: [
      { name: 'Strategy Discovery Call', description: 'High-level business audit and market entry roadmap', durationMin: 60, price: 1200 },
      { name: 'Operational Advisory', description: 'Process optimization and SaaS scaling consultation', durationMin: 45, price: 850 }
    ]
  },
  EDUCATION: {
    vertical: BusinessVertical.EDUCATION,
    providerTitleSingular: 'Instructor / Tutor',
    providerTitlePlural: 'Educators & Certified Trainers',
    serviceEntityName: '1-on-1 Tutoring Session',
    encounterRecordName: 'Lesson Notes & Progress Report',
    intakeDocumentLabel: 'Syllabus & Homework Submissions',
    defaultServices: [
      { name: 'STEM / Coding Tutoring', description: 'Customized 1-on-1 programming and math lesson', durationMin: 60, price: 250 },
      { name: 'Academic Test Prep', description: 'Intensive exam preparation and practice review', durationMin: 45, price: 200 }
    ]
  },
  CUSTOM: {
    vertical: BusinessVertical.CUSTOM,
    providerTitleSingular: 'Professional Specialist',
    providerTitlePlural: 'Specialists',
    serviceEntityName: 'Consultation Appointment',
    encounterRecordName: 'Session Summary & Action Items',
    intakeDocumentLabel: 'Supporting Documentation',
    defaultServices: [
      { name: 'Standard Consultation', description: 'Direct professional consultation appointment', durationMin: 30, price: 300 }
    ]
  }
};

export async function provisionTenant(params: {
  name: string;
  slug: string;
  vertical: BusinessVertical;
  adminEmail: string;
  adminName: string;
  country?: string;
  defaultTz?: string;
  currency?: string;
  planSlug?: string;
  primaryColor?: string;
}) {
  // Validate slug uniqueness
  const existing = await prisma.tenant.findUnique({ where: { slug: params.slug } });
  if (existing) throw new Error(`TENANT_SLUG_CONFLICT: Slug '${params.slug}' is already registered.`);

  const verticalConfig = VERTICAL_REGISTRY[params.vertical] || VERTICAL_REGISTRY.HEALTHCARE;

  // Transactional tenant provisioning
  const tenant = await prisma.tenant.create({
    data: {
      name: params.name,
      slug: params.slug,
      vertical: params.vertical,
      category: params.vertical.toString(),
      status: TenantStatus.ACTIVE,
      country: params.country || 'AE',
      defaultTz: params.defaultTz || 'Asia/Dubai',
      currency: params.currency || 'AED',
      primaryColor: params.primaryColor || '#1E3A8A',
      branding: {
        create: {
          businessName: params.name,
          tagline: `Premier ${verticalConfig.serviceEntityName} Provider`,
          primaryColor: params.primaryColor || '#1E3A8A',
          secondaryColor: '#0D9488',
          accentColor: '#F59E0B'
        }
      },
      commissionConfig: {
        create: {
          platformRatePct: 15.0,
          processingFeeFixed: 5.0
        }
      },
      users: {
        create: {
          email: params.adminEmail,
          name: params.adminName,
          role: 'TENANT_ADMIN'
        }
      }
    },
    include: {
      branding: true,
      commissionConfig: true,
      users: true
    }
  });

  // Seed default vertical service offerings
  const adminUser = tenant.users[0];
  const providerProfile = await prisma.providerProfile.create({
    data: {
      tenantId: tenant.id,
      userId: adminUser.id,
      title: `Lead ${verticalConfig.providerTitleSingular}`,
      specialization: `${params.vertical} Specialist`,
      licenseNumber: `LIC-${params.slug.toUpperCase()}-01`,
      bio: `Experienced certified ${verticalConfig.providerTitleSingular.toLowerCase()} providing tailored appointments.`
    }
  });

  for (const srv of verticalConfig.defaultServices) {
    await prisma.serviceOffering.create({
      data: {
        tenantId: tenant.id,
        providerId: providerProfile.id,
        name: srv.name,
        description: srv.description,
        durationMin: srv.durationMin,
        price: srv.price,
        currency: tenant.currency
      }
    });
  }

  // Record audit log
  await prisma.auditLog.create({
    data: {
      tenantId: tenant.id,
      actorId: adminUser.id,
      action: 'TENANT_PROVISIONED',
      entityId: tenant.id,
      metadata: JSON.stringify({ vertical: params.vertical, plan: params.planSlug || 'starter' })
    }
  });

  return { tenant, providerProfile, verticalConfig };
}

export async function resolveTenantByHostname(hostname: string) {
  // 1. Check custom domain mapping
  const mapping = await prisma.domainMapping.findUnique({
    where: { hostname },
    include: { tenant: { include: { branding: true } } }
  });

  if (mapping && mapping.isVerified) {
    return mapping.tenant;
  }

  // 2. Check subdomain prefix (e.g., apex.orynconsult.com)
  const parts = hostname.split('.');
  if (parts.length > 2) {
    const slug = parts[0];
    const tenant = await prisma.tenant.findUnique({
      where: { slug },
      include: { branding: true }
    });
    if (tenant) return tenant;
  }

  // Default to first active tenant or null
  return await prisma.tenant.findFirst({
    where: { status: TenantStatus.ACTIVE },
    include: { branding: true }
  });
}
