import { Router } from 'express';
import { requireAuth } from '../../shared/middleware/auth.js';
import * as service from './service.js';

export const authRouter = Router();

authRouter.post('/register', async (req, res) => {
  res.status(201).json(await service.register(req.body));
});

authRouter.post('/login', async (req, res) => {
  res.json(await service.login(req.body));
});

authRouter.get('/me', requireAuth, async (req, res) => {
  res.json(await service.me(req.user.id));
});