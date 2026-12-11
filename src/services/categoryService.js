import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/HttpError.js';

export async function getAll(type) {
  return prisma.category.findMany({
    where: type ? { type } : undefined,
    orderBy: { name: 'asc' },
  });
}

export async function getById(id) {
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { transactions: true } } },
  });
  if (!category) throw new HttpError(404, 'Категория не найдена');
  return category;
}

export async function create(data) {
  return prisma.category.create({ data });
}

export async function update(id, data) {
  await getById(id);
  return prisma.category.update({ where: { id }, data });
}

export async function remove(id) {
  const category = await getById(id);
  if (category._count.transactions > 0) {
    throw new HttpError(409, 'Нельзя удалить категорию: к ней привязаны операции');
  }
  await prisma.category.delete({ where: { id } });
}
