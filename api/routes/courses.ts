/**
 * Course routes.
 */
import { Router, type Request, type Response } from 'express';
import { db } from '../db/index.js';
import type { Course, Chapter } from '../types.js';

const router = Router();

router.get('/', (req: Request, res: Response): void => {
  const lang = req.query.lang as string | undefined;
  const level = req.query.level as string | undefined;
  const topic = req.query.topic as string | undefined;

  const clauses: string[] = [];
  const params: unknown[] = [];
  if (lang) {
    clauses.push('lang = ?');
    params.push(lang);
  }
  if (level) {
    clauses.push('level = ?');
    params.push(level);
  }
  if (topic) {
    clauses.push('topic = ?');
    params.push(topic);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const courses = db
    .prepare(`SELECT * FROM courses ${where} ORDER BY popularity DESC`)
    .all(...params) as Omit<Course, 'chapters'>[];

  const result: Course[] = courses.map((c) => {
    const chapters = db
      .prepare('SELECT id, title, duration, sort_order as sortOrder FROM chapters WHERE course_id = ? ORDER BY sort_order ASC')
      .all(c.id) as { id: string; title: string; duration: number; sortOrder: number }[];
    const chapterList: Chapter[] = chapters.map((ch, i) => ({
      id: ch.id,
      title: ch.title,
      duration: ch.duration,
      status: i === 0 ? 'doing' : 'todo',
    }));
    return { ...c, chapters: chapterList };
  });
  res.json({ code: 0, data: result, message: 'ok' });
});

router.get('/:id', (req: Request, res: Response): void => {
  const c = db
    .prepare('SELECT * FROM courses WHERE id = ?')
    .get(req.params.id) as Omit<Course, 'chapters'> | undefined;
  if (!c) {
    res.status(404).json({ code: 404, data: null, message: 'Course not found' });
    return;
  }
  const chapters = db
    .prepare('SELECT id, title, duration, sort_order as sortOrder FROM chapters WHERE course_id = ? ORDER BY sort_order ASC')
    .all(c.id) as { id: string; title: string; duration: number; sortOrder: number }[];
  const chapterList: Chapter[] = chapters.map((ch, i) => ({
    id: ch.id,
    title: ch.title,
    duration: ch.duration,
    status: i === 0 ? 'doing' : 'todo',
  }));
  res.json({ code: 0, data: { ...c, chapters: chapterList }, message: 'ok' });
});

export default router;
