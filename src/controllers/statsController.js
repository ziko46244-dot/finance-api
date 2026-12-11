import * as statsService from '../services/statsService.js';
import { dateRange, requireOneOf, TRANSACTION_TYPES } from '../utils/validate.js';

export async function balance(req, res) {
  const date = dateRange(req.query.from, req.query.to);
  res.json(await statsService.balance(req.user.id, date));
}

export async function byCategory(req, res) {
  const { type } = req.query;
  if (type) requireOneOf(type, TRANSACTION_TYPES, 'type');
  const date = dateRange(req.query.from, req.query.to);
  res.json(await statsService.byCategory(req.user.id, type, date));
}
