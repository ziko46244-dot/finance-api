import * as transactionService from '../services/transactionService.js';
import { HttpError } from '../utils/HttpError.js';
import {
  dateRange,
  parseDate,
  parseId,
  requireAmount,
  requireBody,
  requireOneOf,
  requireString,
  TRANSACTION_TYPES,
} from '../utils/validate.js';

function readTransaction(body, partial) {
  const data = {};

  if (!partial || body.amount !== undefined) data.amount = requireAmount(body.amount);
  if (!partial || body.categoryId !== undefined) data.categoryId = parseId(body.categoryId, 'categoryId');

  if (body.description !== undefined && body.description !== null) {
    data.description = requireString(body.description, 'description', { max: 255 });
  }
  if (body.date !== undefined) data.date = parseDate(body.date);

  if (partial && Object.keys(data).length === 0) {
    throw new HttpError(400, 'Передайте хотя бы одно поле: amount, categoryId, description или date');
  }
  return data;
}

export async function getAll(req, res) {
  const { type, categoryId, from, to } = req.query;
  const filters = {
    type: type ? requireOneOf(type, TRANSACTION_TYPES, 'type') : undefined,
    categoryId: categoryId ? parseId(categoryId, 'categoryId') : undefined,
    date: dateRange(from, to),
    page: Math.max(1, Number(req.query.page) || 1),
    limit: Math.min(100, Math.max(1, Number(req.query.limit) || 20)),
  };
  res.json(await transactionService.getAll(req.user, filters));
}

export async function getById(req, res) {
  res.json(await transactionService.getById(parseId(req.params.id), req.user));
}

export async function create(req, res) {
  const data = readTransaction(requireBody(req.body), false);
  res.status(201).json(await transactionService.create(req.user, data));
}

export async function update(req, res) {
  const data = readTransaction(requireBody(req.body), true);
  res.json(await transactionService.update(parseId(req.params.id), req.user, data));
}

export async function remove(req, res) {
  await transactionService.remove(parseId(req.params.id), req.user);
  res.status(204).send();
}
