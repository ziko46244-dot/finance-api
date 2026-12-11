import { HttpError } from '../utils/HttpError.js';

export function notFound(req, res) {
  res.status(404).json({ error: `Маршрут ${req.method} ${req.originalUrl} не найден` });
}

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON в теле запроса' });
  }

  if (err.code === 'P2002') {
    return res.status(409).json({ error: 'Запись с такими данными уже существует' });
  }
  if (err.code === 'P2025') {
    return res.status(404).json({ error: 'Запись не найдена' });
  }
  if (err.code === 'P2003') {
    return res.status(409).json({ error: 'Операция невозможна: есть связанные записи' });
  }

  console.error(err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
}
