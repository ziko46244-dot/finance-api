import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/HttpError.js';

const withRelations = {
  category: { select: { id: true, name: true, type: true } },
  user: { select: { id: true, name: true, email: true } },
};

function ownerFilter(currentUser) {
  return currentUser.role === 'admin' ? {} : { userId: currentUser.id };
}

async function findCategory(categoryId) {
  const category = await prisma.category.findUnique({ where: { id: categoryId } });
  if (!category) throw new HttpError(400, 'Категория с таким categoryId не существует');
  return category;
}

async function findAccessible(id, currentUser) {
  const transaction = await prisma.transaction.findUnique({ where: { id }, include: withRelations });
  if (!transaction) throw new HttpError(404, 'Операция не найдена');
  if (currentUser.role !== 'admin' && transaction.userId !== currentUser.id) {
    throw new HttpError(403, 'Это операция другого пользователя');
  }
  return transaction;
}

export async function getAll(currentUser, { type, categoryId, date, page, limit }) {
  const where = { ...ownerFilter(currentUser) };
  if (type) where.type = type;
  if (categoryId) where.categoryId = categoryId;
  if (date) where.date = date;

  const [items, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: withRelations,
      orderBy: { date: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.transaction.count({ where }),
  ]);

  return { total, page, limit, items };
}

export async function getById(id, currentUser) {
  return findAccessible(id, currentUser);
}

export async function create(currentUser, data) {
  const category = await findCategory(data.categoryId);
  return prisma.transaction.create({
    data: {
      ...data,
      type: category.type,
      userId: currentUser.id,
    },
    include: withRelations,
  });
}

export async function update(id, currentUser, data) {
  await findAccessible(id, currentUser);
  if (data.categoryId) {
    const category = await findCategory(data.categoryId);
    data.type = category.type;
  }
  return prisma.transaction.update({ where: { id }, data, include: withRelations });
}

export async function remove(id, currentUser) {
  await findAccessible(id, currentUser);
  await prisma.transaction.delete({ where: { id } });
}
