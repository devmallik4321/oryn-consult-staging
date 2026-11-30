const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function run() {
  const b = await prisma.booking.findUnique({
    where: { id: 'd5ccf7bb-fe27-45c1-8b06-c29368454530' },
    include: { customer: true, provider: { include: { user: true } } }
  });
  console.log('Customer User ID:', b.customerId);
  console.log('Provider User ID:', b.provider.user.id);
  console.log('Provider Profile ID:', b.providerId);
  await prisma.$disconnect();
}
run();
