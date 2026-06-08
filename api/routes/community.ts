/**
 * Community routes.
 */
import { Router, type Request, type Response } from 'express';
import { randomUUID } from 'crypto';
import { z } from 'zod';
import { db } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import type { Post } from '../types.js';

const router = Router();

router.get('/posts', requireAuth, (req: Request, res: Response): void => {
  const user = req.user!;
  const tag = req.query.tag as string | undefined;
  const clauses: string[] = [];
  const params: unknown[] = [];
  if (tag) {
    clauses.push('p.tag = ?');
    params.push(tag);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db
    .prepare(
      `SELECT p.id, p.author_id as authorId, p.title, p.content, p.tag, p.likes, p.created_at as createdAt,
              u.nickname as authorName, u.avatar_color as authorColor,
              EXISTS(SELECT 1 FROM post_likes pl WHERE pl.post_id = p.id AND pl.user_id = ?) as liked
       FROM posts p JOIN users u ON u.id = p.author_id
       ${where} ORDER BY p.created_at DESC`,
    )
    .all(user.id, ...params) as Post[];

  res.json({ code: 0, data: rows, message: 'ok' });
});

const createSchema = z.object({
  title: z.string().min(1).max(80),
  content: z.string().min(1).max(2000),
  tag: z.string().min(1).max(20),
});

router.post('/posts', requireAuth, (req: Request, res: Response): void => {
  const parsed = createSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: 400, data: null, message: 'Invalid post payload' });
    return;
  }
  const user = req.user!;
  const { title, content, tag } = parsed.data;
  const id = randomUUID();
  const createdAt = new Date().toISOString();
  db.prepare(
    `INSERT INTO posts (id, author_id, title, content, tag, likes, created_at)
     VALUES (?, ?, ?, ?, ?, 0, ?)`,
  ).run(id, user.id, title, content, tag, createdAt);

  // unlock social-butterfly
  db.prepare(
    `INSERT OR IGNORE INTO achievement_unlock (id, user_id, achievement_id, unlocked_at)
     VALUES (?, ?, 'social-butterfly', ?)`,
  ).run(randomUUID(), user.id, new Date().toISOString());

  const post: Post = {
    id,
    authorId: user.id,
    authorName: user.nickname,
    authorColor: user.avatarColor,
    title,
    content,
    tag,
    likes: 0,
    liked: false,
    createdAt,
  };
  res.json({ code: 0, data: post, message: 'ok' });
});

router.post('/posts/:id/like', requireAuth, (req: Request, res: Response): void => {
  const user = req.user!;
  const postId = req.params.id;
  const existing = db
    .prepare('SELECT 1 FROM post_likes WHERE post_id = ? AND user_id = ?')
    .get(postId, user.id);
  if (existing) {
    db.prepare('DELETE FROM post_likes WHERE post_id = ? AND user_id = ?').run(postId, user.id);
    db.prepare('UPDATE posts SET likes = MAX(0, likes - 1) WHERE id = ?').run(postId);
  } else {
    db.prepare('INSERT INTO post_likes (post_id, user_id) VALUES (?, ?)').run(postId, user.id);
    db.prepare('UPDATE posts SET likes = likes + 1 WHERE id = ?').run(postId);
  }
  const updated = db
    .prepare('SELECT likes FROM posts WHERE id = ?')
    .get(postId) as { likes: number } | undefined;
  res.json({ code: 0, data: { likes: updated?.likes ?? 0, liked: !existing }, message: 'ok' });
});

export default router;
