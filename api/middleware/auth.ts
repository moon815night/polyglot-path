/**
 * JWT auth middleware.
 */
import type { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../db/index.js';
import type { User } from '../types.js';

const JWT_SECRET = process.env.JWT_SECRET || 'polyglot-path-dev-secret-change-me';
const TOKEN_TTL = '7d';

export function signToken(userId: string): string {
  return jwt.sign({ uid: userId }, JWT_SECRET, { expiresIn: TOKEN_TTL });
}

export function verifyToken(token: string): { uid: string } | null {
  try {
    const payload = jwt.verify(token, JWT_SECRET) as { uid: string };
    return payload;
  } catch {
    return null;
  }
}

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}

export function attachUser(req: Request, _res: Response, next: NextFunction) {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) {
    const token = auth.substring(7);
    const payload = verifyToken(token);
    if (payload) {
      const row = db
        .prepare(
          'SELECT id, email, nickname, avatar_color as avatarColor, target_lang as targetLang, level, xp, streak, created_at as createdAt FROM users WHERE id = ?',
        )
        .get(payload.uid) as User | undefined;
      if (row) req.user = row;
    }
  }
  next();
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.user) {
    res.status(401).json({ code: 401, data: null, message: 'Not authenticated' });
    return;
  }
  next();
}
