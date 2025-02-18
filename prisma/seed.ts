import { PrismaClient } from '@prisma/client';
import { createHash } from 'crypto';

const prisma = new PrismaClient();

const md5 = (data: string) => {
  return createHash('md5').update(data).digest('hex');
};

async function main() {
  const data = {
    name: 'Admin',
    role: 0,
    password: md5('password1'),
  };

  const admin = await prisma.user.upsert({
    where: { email: 'admin@cmc.vn' },
    update: data,
    create: { email: 'admin@cmc.vn', ...data },
  });

  console.log(admin);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
