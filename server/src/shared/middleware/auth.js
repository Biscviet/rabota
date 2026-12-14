import jwt from 'jsonwebtoken';
import { config } from '../config.js';
import { AppError } from '../errors.js';

export function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'UNAUTHORIZED', 'Требуется токен: Authorization: Bearer <token>');
  }
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    req.user = { id: payload.id, role: payload.role, email: payload.email };
  } catch {
    throw new AppError(401, 'UNAUTHORIZED', 'Токен недействителен или истёк');
  }
  next();
}

export const requireRole = (role) => (req, res, next) => {
  if (req.user?.role !== role) {
    return next(new AppError(403, 'FORBIDDEN', 'Недостаточно прав'));
  }
  next();
};