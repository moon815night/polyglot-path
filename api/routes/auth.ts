/**
 * Auth routes — register / login / logout / me
 */
import { Router, type Request, type Response } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { randomUUID } from 'crypto';
import { db } from '../db/index.js';
import { signToken, requireAuth } from '../middleware/auth.js';
import type { User } from '../types.js';

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  nickname: z.string().min(1).max(20),
  targetLang: z.enum(['en', 'ja', 'ko']).default('en'),
});

router.post('/register', (req: Request, res: Response): void => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: 400, data: null, message: 'Invalid registration payload' });
    return;
  }
  const { email, password, nickname, targetLang } = parsed.data;
  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (existing) {
    res.status(409).json({ code: 409, data: null, message: 'Email already registered' });
    return;
  }
  const id = randomUUID();
  const passwordHash = bcrypt.hashSync(password, 10);
  const colors = ['#FF6B4A', '#E94B6A', '#7C5CFF', '#5CD8FF', '#F5C66A'];
  const avatarColor = colors[Math.floor(Math.random() * colors.length)];
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO users (id, email, password_hash, nickname, avatar_color, target_lang, level, xp, streak, created_at)
     VALUES (?, ?, ?, ?, ?, ?, 'A1', 0, 0, ?)`,
  ).run(id, email, passwordHash, nickname, avatarColor, targetLang, createdAt);
  const user = db
    .prepare(
      'SELECT id, email, nickname, avatar_color as avatarColor, target_lang as targetLang, level, xp, streak, created_at as createdAt FROM users WHERE id = ?',
    )
    .get(id) as User;
  const token = signToken(id);
  res.json({ code: 0, data: { user, token }, message: 'ok' });
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/login', (req: Request, res: Response): void => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: 400, data: null, message: 'Invalid login payload' });
    return;
  }
  const { email, password } = parsed.data;
  const row = db
    .prepare(
      'SELECT id, email, password_hash as passwordHash, nickname, avatar_color as avatarColor, target_lang as targetLang, level, xp, streak, created_at as createdAt FROM users WHERE email = ?',
    )
    .get(email) as
    | (User & { passwordHash: string })
    | undefined;
  if (!row || !bcrypt.compareSync(password, row.passwordHash)) {
    res.status(401).json({ code: 401, data: null, message: 'Invalid email or password' });
    return;
  }
  const { passwordHash: _ph, ...user } = row;
  void _ph;
  const token = signToken(row.id);
  res.json({ code: 0, data: { user, token }, message: 'ok' });
});

router.post('/logout', (_req: Request, res: Response): void => {
  res.json({ code: 0, data: true, message: 'ok' });
});

router.get('/me', requireAuth, (req: Request, res: Response): void => {
  res.json({ code: 0, data: req.user, message: 'ok' });
});

export default router;
