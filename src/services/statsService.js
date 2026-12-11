import { prisma } from '../config/prisma.js';

export async function balance(userId, date) {
  const where = { userId };
  if (date) where.date = date;

  const groups = await prisma.transaction.groupBy({
    by: ['type'],
    where,
    _sum: { amount: true },
  });

  const sum = (type) => Number(groups.find((g) => g.type === type)?._sum.amount ?? 0);
  const income = sum('INCOME');
  const expense = sum('EXPENSE');

  return { income, expense, balance: income - expense };
}

export async function byCategory(userId, type, date) {
  const where = { userId };
  if (type) where.type = type;
  if (date) where.date = date;

  const groups = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where,
    _sum: { amount: true },
    _count: { _all: true },
  });

  const categories = await prisma.category.findMany({
    where: { id: { in: groups.map((g) => g.categoryId) } },
  });

  return groups
    .map((g) => {
      const category = categories.find((c) => c.id === g.categoryId);
      return {
        categoryId: g.categoryId,
        category: category?.name,
        type: category?.type,
        total: Number(g._sum.amount),
        count: g._count._all,
      };
    })
    .sort((a, b) => b.total - a.total);
}
