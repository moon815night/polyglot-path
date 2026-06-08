/**
 * Progress + recommendation + achievements routes.
 */
import { Router, type Request, type Response } from 'express';
import { randomUUID } from 'crypto';
import { z } from 'zod';
import { db } from '../db/index.js';
import { requireAuth } from '../middleware/auth.js';
import { wordBank, grammarBank, listeningBank } from '../data/bank.js';
import type { Progress, Module, Recommendation, Achievement, User } from '../types.js';

const router = Router();

const submitSchema = z.object({
  module: z.enum(['words', 'grammar', 'speaking', 'listening']),
  score: z.number().min(0).max(100),
  xp: z.number().min(0).max(500).default(20),
  meta: z.record(z.unknown()).optional(),
});

router.post('/', requireAuth, (req: Request, res: Response): void => {
  const parsed = submitSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ code: 400, data: null, message: 'Invalid progress payload' });
    return;
  }
  const user = req.user as User;
  const { module, score, xp, meta } = parsed.data;
  const id = randomUUID();
  db.prepare(
    `INSERT INTO progress (id, user_id, module, score, xp_gained, meta, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
  ).run(id, user.id, module, score, xp, meta ? JSON.stringify(meta) : null, new Date().toISOString());

  // Update user xp & streak
  const newXp = user.xp + xp;
  // naive level up
  let newLevel = user.level;
  if (newXp >= 3000) newLevel = 'C1';
  else if (newXp >= 2000) newLevel = 'B2';
  else if (newXp >= 1200) newLevel = 'B1';
  else if (newXp >= 500) newLevel = 'A2';
  db.prepare('UPDATE users SET xp = ?, level = ? WHERE id = ?').run(newXp, newLevel, user.id);

  // Auto-unlock achievements
  db.prepare('SELECT COUNT(*) as c FROM progress WHERE user_id = ?').get(user.id);
  const achievements = db.prepare('SELECT * FROM achievements').all() as {
    id: string;
    title: string;
    description: string;
    icon: string;
    threshold: number;
    metric: string;
  }[];
  for (const a of achievements) {
    let value = 0;
    if (a.metric === 'xp') value = newXp;
    else if (a.metric === 'streak') value = user.streak;
    else if (a.metric === 'words') {
      value = (db
        .prepare(`SELECT COUNT(*) as c FROM progress WHERE user_id = ? AND module = 'words'`)
        .get(user.id) as { c: number }).c;
    } else if (a.metric === 'speaking') {
      value = (db
        .prepare(`SELECT COUNT(*) as c FROM progress WHERE user_id = ? AND module = 'speaking'`)
        .get(user.id) as { c: number }).c;
    } else if (a.metric === 'listening') {
      value = (db
        .prepare(`SELECT COUNT(*) as c FROM progress WHERE user_id = ? AND module = 'listening'`)
        .get(user.id) as { c: number }).c;
    } else if (a.metric === 'grammar') {
      value = (db
        .prepare(`SELECT COUNT(*) as c FROM progress WHERE user_id = ? AND module = 'grammar'`)
        .get(user.id) as { c: number }).c;
    } else if (a.metric === 'posts') {
      value = (db
        .prepare('SELECT COUNT(*) as c FROM posts WHERE author_id = ?')
        .get(user.id) as { c: number }).c;
    }
    if (value >= a.threshold) {
      db.prepare(
        `INSERT OR IGNORE INTO achievement_unlock (id, user_id, achievement_id, unlocked_at)
         VALUES (?, ?, ?, ?)`,
      ).run(randomUUID(), user.id, a.id, new Date().toISOString());
    }
  }

  res.json({
    code: 0,
    data: {
      xp: newXp,
      level: newLevel,
    },
    message: 'ok',
  });
});

router.get('/', requireAuth, (req: Request, res: Response): void => {
  const user = req.user as User;
  const rows = db
    .prepare(
      `SELECT module, score, xp_gained, meta, created_at FROM progress
       WHERE user_id = ? ORDER BY created_at DESC LIMIT 200`,
    )
    .all(user.id) as { module: Module; score: number; xp_gained: number; meta: string | null; created_at: string }[];

  const now = Date.now();
  const dayMs = 86400000;
  const weekMinutes = Array(7).fill(0);
  let minutesToday = 0;
  let wordsLearned = 0;
  const moduleDistribution: Record<Module, number> = { words: 0, grammar: 0, speaking: 0, listening: 0 };
  rows.forEach((r) => {
    const meta = r.meta ? JSON.parse(r.meta) : { minutes: 0 };
    const minutes = meta?.minutes ?? 0;
    const age = (now - new Date(r.created_at).getTime()) / dayMs;
    if (age < 7) {
      const dayIdx = 6 - Math.floor(age);
      if (dayIdx >= 0 && dayIdx < 7) weekMinutes[dayIdx] += minutes;
    }
    if (age < 1) minutesToday += minutes;
    if (r.module === 'words') wordsLearned += 1;
    moduleDistribution[r.module] += minutes;
  });

  const progress: Progress = {
    totalXp: user.xp,
    streak: user.streak,
    wordsLearned,
    minutesToday,
    weekMinutes,
    moduleDistribution,
  };
  res.json({ code: 0, data: progress, message: 'ok' });
});

/**
 * Personalized recommendations.
 */
router.get('/recommend/all', requireAuth, (req: Request, res: Response): void => {
  const user = req.user as User;
  const target = user.targetLang;
  const day = new Date().getDate();

  const w = wordBank.filter((x) => x.lang === target);
  const g = grammarBank.filter((x) => x.lang === target);
  const l = listeningBank.filter((x) => x.lang === target);

  const dailyWord = w[day % w.length] ?? wordBank[0];
  const dailyGrammar = g[day % g.length] ?? grammarBank[0];
  const dailyListening = l[day % l.length] ?? listeningBank[0];

  const courseRow = db
    .prepare('SELECT id FROM courses WHERE lang = ? ORDER BY popularity DESC LIMIT 1')
    .get(target) as { id: string } | undefined;
  const suggestedCourseId = courseRow?.id ?? 'en-a1-1';

  const reasonMap: Record<string, string> = {
    en: `Today's plan sharpens your everyday English — 1 word, 1 grammar, 1 listening.`,
    ja: `今日のメニュー：単語・文法・ヒアリング各1問ずつ、集中して取り組みましょう。`,
    ko: `오늘의 추천: 어휘 1개, 문법 1개, 듣기 1개. 짧지만 강도 있게!`,
  };

  const rec: Recommendation = {
    dailyWord,
    dailyGrammar,
    dailyListening,
    suggestedCourseId,
    reason: reasonMap[target] ?? reasonMap.en,
  };
  res.json({ code: 0, data: rec, message: 'ok' });
});

/**
 * Achievements list
 */
router.get('/achievements/all', requireAuth, (req: Request, res: Response): void => {
  const user = req.user as User;
  const all = db.prepare('SELECT * FROM achievements').all() as {
    id: string;
    title: string;
    description: string;
    icon: string;
    threshold: number;
    metric: string;
  }[];
  const unlocks = db
    .prepare('SELECT achievement_id as id, unlocked_at as unlockedAt FROM achievement_unlock WHERE user_id = ?')
    .all(user.id) as { id: string; unlockedAt: string }[];
  const unlockMap = new Map(unlocks.map((u) => [u.id, u.unlockedAt]));

  const wordsCount = (db
    .prepare(`SELECT COUNT(*) as c FROM progress WHERE user_id = ? AND module = 'words'`)
    .get(user.id) as { c: number }).c;
  const speakingCount = (db
    .prepare(`SELECT COUNT(*) as c FROM progress WHERE user_id = ? AND module = 'speaking'`)
    .get(user.id) as { c: number }).c;
  const listeningCount = (db
    .prepare(`SELECT COUNT(*) as c FROM progress WHERE user_id = ? AND module = 'listening'`)
    .get(user.id) as { c: number }).c;
  const grammarCount = (db
    .prepare(`SELECT COUNT(*) as c FROM progress WHERE user_id = ? AND module = 'grammar'`)
    .get(user.id) as { c: number }).c;
  const postsCount = (db
    .prepare('SELECT COUNT(*) as c FROM posts WHERE author_id = ?')
    .get(user.id) as { c: number }).c;

  const metricValue: Record<string, number> = {
    xp: user.xp,
    streak: user.streak,
    words: wordsCount,
    speaking: speakingCount,
    listening: listeningCount,
    grammar: grammarCount,
    posts: postsCount,
  };

  const result: Achievement[] = all.map((a) => {
    const value = metricValue[a.metric] ?? 0;
    return {
      id: a.id,
      title: a.title,
      description: a.description,
      icon: a.icon,
      unlocked: unlockMap.has(a.id),
      unlockedAt: unlockMap.get(a.id),
      progress: Math.min(value, a.threshold),
      threshold: a.threshold,
    };
  });

  res.json({ code: 0, data: result, message: 'ok' });
});

export default router;
