import * as userService from '../services/userService.js';
import { parseId, requireBody, requireOneOf, ROLES } from '../utils/validate.js';

export async function getAll(req, res) {
  res.json(await userService.getAll());
}

export async function getById(req, res) {
  res.json(await userService.getById(parseId(req.params.id)));
}

export async function changeRole(req, res) {
  const body = requireBody(req.body);
  const role = requireOneOf(body.role, ROLES, 'role');
  res.json(await userService.changeRole(parseId(req.params.id), role, req.user.id));
}

export async function remove(req, res) {
  await userService.remove(parseId(req.params.id), req.user.id);
  res.status(204).send();
}
