import * as categoryService from '../services/categoryService.js';
import { HttpError } from '../utils/HttpError.js';
import { parseId, requireBody, requireOneOf, requireString, TRANSACTION_TYPES } from '../utils/validate.js';

export async function getAll(req, res) {
  const { type } = req.query;
  if (type) requireOneOf(type, TRANSACTION_TYPES, 'type');
  res.json(await categoryService.getAll(type));
}

export async function getById(req, res) {
  res.json(await categoryService.getById(parseId(req.params.id)));
}

export async function create(req, res) {
  const body = requireBody(req.body);
  const category = await categoryService.create({
    name: requireString(body.name, 'name', { max: 50 }),
    type: requireOneOf(body.type, TRANSACTION_TYPES, 'type'),
  });
  res.status(201).json(category);
}

export async function update(req, res) {
  const body = requireBody(req.body);
  const data = {};
  if (body.name !== undefined) data.name = requireString(body.name, 'name', { max: 50 });
  if (body.type !== undefined) data.type = requireOneOf(body.type, TRANSACTION_TYPES, 'type');
  if (Object.keys(data).length === 0) throw new HttpError(400, 'Передайте хотя бы одно поле: name или type');

  res.json(await categoryService.update(parseId(req.params.id), data));
}

export async function remove(req, res) {
  await categoryService.remove(parseId(req.params.id));
  res.status(204).send();
}
