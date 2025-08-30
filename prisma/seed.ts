import { PrismaClient } from '@prisma/client';
import { createHash } from 'crypto';
import { join } from 'path';

const createPrismaClient = () => {
  const env = process.env.NODE_ENV || 'development';
  console.log(`Seeding in ${env} environment`);

  // Use absolute paths for database files
  const basePath = join(process.cwd(), 'prisma');

  let dbUrl;
  if (env === 'production') {
    dbUrl = `file:${join(basePath, 'prod.db')}`;
  } else if (env === 'test') {
    dbUrl = `file:${join(basePath, 'test.db')}`;
  } else {
    dbUrl = `file:${join(basePath, 'dev.db')}`;
  }

  console.log(`Using database URL for seeding: ${dbUrl}`);

  return new PrismaClient({
    datasources: {
      db: {
        url: dbUrl,
      },
    },
  });
};

const prisma = createPrismaClient();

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
