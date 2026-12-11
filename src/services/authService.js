import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../config/prisma.js';
import { config } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';

export const publicUserSelect = { id: true, email: true, name: true, role: true, createdAt: true };

function createToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
}

export async function register({ email, name, password }) {
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new HttpError(409, 'Пользователь с таким email уже существует');

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await prisma.user.create({
    data: { email, name, passwordHash, role: 'user' },
    select: publicUserSelect,
  });

  return { user, accessToken: createToken(user) };
}

export async function login({ email, password }) {
  const user = await prisma.user.findUnique({ where: { email } });

  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw new HttpError(401, 'Неверный email или пароль');

  const { passwordHash, ...publicUser } = user;
  return { user: publicUser, accessToken: createToken(user) };
}

export async function getMe(userId) {
  return prisma.user.findUnique({ where: { id: userId }, select: publicUserSelect });
}
