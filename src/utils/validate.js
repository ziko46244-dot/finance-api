import { HttpError } from './HttpError.js';

export const TRANSACTION_TYPES = ['INCOME', 'EXPENSE'];
export const ROLES = ['user', 'admin'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function parseId(value, field = 'id') {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new HttpError(400, `Поле ${field} должно быть целым положительным числом`);
  }
  return id;
}

export function requireString(value, field, { min = 1, max = 255 } = {}) {
  if (typeof value !== 'string' || value.trim().length < min) {
    throw new HttpError(400, `Поле ${field} обязательно (минимум ${min} символ.)`);
  }
  if (value.trim().length > max) {
    throw new HttpError(400, `Поле ${field} не длиннее ${max} символов`);
  }
  return value.trim();
}

export function requireEmail(value) {
  const email = requireString(value, 'email').toLowerCase();
  if (!EMAIL_RE.test(email)) throw new HttpError(400, 'Некорректный email');
  return email;
}

export function requireAmount(value) {
  const amount = Number(value);
  if (typeof value === 'boolean' || value === null || value === '' || !Number.isFinite(amount) || amount <= 0) {
    throw new HttpError(400, 'Поле amount должно быть числом больше 0');
  }
  return amount;
}

export function requireOneOf(value, allowed, field) {
  if (!allowed.includes(value)) {
    throw new HttpError(400, `Поле ${field} должно быть одним из: ${allowed.join(', ')}`);
  }
  return value;
}

export function parseDate(value, field = 'date') {
  const date = new Date(value);
  if (typeof value !== 'string' || Number.isNaN(date.getTime())) {
    throw new HttpError(400, `Поле ${field} должно быть датой, например 2026-11-24`);
  }
  return date;
}

export function dateRange(from, to) {
  if (!from && !to) return undefined;
  const range = {};
  if (from) range.gte = parseDate(from, 'from');
  if (to) {
    const end = parseDate(to, 'to');
    end.setUTCHours(23, 59, 59, 999);
    range.lte = end;
  }
  return range;
}

export function requireBody(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new HttpError(400, 'Тело запроса должно быть JSON-объектом');
  }
  return body;
}
