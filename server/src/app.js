import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import { config } from './shared/config.js';
import { query } from './shared/db.js';
import { AppError, errorHandler } from './shared/errors.js';
import { authRouter } from './modules/auth/routes.js';
import { roomsRouter } from './modules/rooms/routes.js';
import { bookingsRouter } from './modules/bookings/routes.js';

export const app = express();

app.use(cors());            // dev: клиент Vite на :5173 ходит сюда
app.use(express.json());    // парсит JSON-тело в req.body
app.use(morgan('dev'));     // логи запросов

app.use('/uploads', express.static(config.uploadDir)); // раздача фото


app.get('/api/health', async (req, res) => {
  await query('SELECT 1'); // если БД недоступна - будет 500, и это правильно
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRouter);
app.use('/api/rooms', roomsRouter);
app.use('/api', bookingsRouter);
app.use((req, res, next) => next(new AppError(404, 'NOT_FOUND', 'Маршрут не найден')));
app.use(errorHandler);