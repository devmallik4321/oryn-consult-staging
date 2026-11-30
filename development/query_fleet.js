const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function run() {
  const tenants = await prisma.tenant.findMany({
    include: {
      branding: true,
      subscription: { include: { plan: true } },
      users: { where: { role: 'TENANT_ADMIN' } },
      providerProfiles: true,
      serviceOfferings: true,
    }
  });
  console.log('TOTAL_TENANTS:', tenants.length);
  tenants.forEach(t => {
    console.log(JSON.stringify({
      id: t.id,
      name: t.name,
      slug: t.slug,
      vertical: t.vertical,
      plan: t.subscription?.plan?.name || 'NONE',
      admins: t.users.map(u => u.email),
      providers: t.providerProfiles.length,
      services: t.serviceOfferings.length,
      hasBranding: !!t.branding
    }));
  });
  await prisma.$disconnect();
}
run();
