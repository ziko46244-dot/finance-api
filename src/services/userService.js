import { prisma } from '../config/prisma.js';
import { HttpError } from '../utils/HttpError.js';
import { publicUserSelect } from './authService.js';

export async function getAll() {
  return prisma.user.findMany({
    select: { ...publicUserSelect, _count: { select: { transactions: true } } },
    orderBy: { id: 'asc' },
  });
}

export async function getById(id) {
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      ...publicUserSelect,
      transactions: {
        take: 10,
        orderBy: { date: 'desc' },
        include: { category: { select: { id: true, name: true } } },
      },
    },
  });
  if (!user) throw new HttpError(404, 'Пользователь не найден');
  return user;
}

export async function changeRole(id, role, currentUserId) {
  if (id === currentUserId) throw new HttpError(400, 'Нельзя изменить свою собственную роль');
  return prisma.user.update({ where: { id }, data: { role }, select: publicUserSelect });
}

export async function remove(id, currentUserId) {
  if (id === currentUserId) throw new HttpError(400, 'Нельзя удалить самого себя');
  await prisma.user.delete({ where: { id } });
}
