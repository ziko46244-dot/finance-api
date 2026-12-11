import * as authService from '../services/authService.js';
import { requireBody, requireEmail, requireString } from '../utils/validate.js';

export async function register(req, res) {
  const body = requireBody(req.body);
  const data = {
    email: requireEmail(body.email),
    name: requireString(body.name, 'name', { min: 2, max: 100 }),
    password: requireString(body.password, 'password', { min: 6, max: 100 }),
  };
  const result = await authService.register(data);
  res.status(201).json(result);
}

export async function login(req, res) {
  const body = requireBody(req.body);
  const result = await authService.login({
    email: requireEmail(body.email),
    password: requireString(body.password, 'password'),
  });
  res.json(result);
}

export async function me(req, res) {
  res.json(await authService.getMe(req.user.id));
}
