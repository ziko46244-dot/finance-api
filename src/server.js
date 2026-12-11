import { config } from './config/env.js';
import app from './app.js';

app.listen(config.port, () => {
  console.log(`Сервер запущен: http://localhost:${config.port}/api`);
});
