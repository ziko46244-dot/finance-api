import bcrypt from 'bcryptjs';
import { prisma } from '../src/config/prisma.js';

async function main() {
  await prisma.$executeRawUnsafe('TRUNCATE TABLE "transactions", "categories", "users" RESTART IDENTITY CASCADE');

  const admin = await prisma.user.create({
    data: { email: 'admin@finance.kz', name: 'Администратор', role: 'admin', passwordHash: await bcrypt.hash('admin123', 10) },
  });
  const user = await prisma.user.create({
    data: { email: 'user@finance.kz', name: 'султан', role: 'user', passwordHash: await bcrypt.hash('user123', 10) },
  });

  const names = [
    ['Зарплата', 'INCOME'],
    ['Фриланс', 'INCOME'],
    ['Продукты', 'EXPENSE'],
    ['Транспорт', 'EXPENSE'],
    ['Развлечения', 'EXPENSE'],
  ];
  const cat = {};
  for (const [name, type] of names) {
    cat[name] = await prisma.category.create({ data: { name, type } });
  }

  const t = (amount, name, description, date) => ({
    amount,
    type: cat[name].type,
    categoryId: cat[name].id,
    userId: user.id,
    description,
    date: new Date(date),
  });

  await prisma.transaction.createMany({
    data: [
      t(300000, 'Зарплата', 'Зарплата за октябрь', '2026-10-05'),
      t(80000, 'Фриланс', 'Заказ на сайт', '2026-10-15'),
      t(25000, 'Продукты', 'Супермаркет', '2026-10-07'),
      t(5000, 'Транспорт', 'Проездной', '2026-10-01'),
      t(12000, 'Развлечения', 'Кино и кафе', '2026-10-20'),
      t(300000, 'Зарплата', 'Зарплата за ноябрь', '2026-11-05'),
      t(18000, 'Продукты', 'Продукты на неделю', '2026-11-08'),
      t(3500, 'Транспорт', 'Такси', '2026-11-10'),
    ],
  });

  await prisma.transaction.create({
    data: { amount: 150000, type: 'INCOME', categoryId: cat['Зарплата'].id, userId: admin.id, description: 'Зарплата админа', date: new Date('2026-11-05') },
  });

  console.log('Тестовые данные добавлены');
  console.log('admin@finance.kz / admin123');
  console.log('user@finance.kz  / user123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
