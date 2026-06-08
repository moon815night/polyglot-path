/**
 * Database initialization using better-sqlite3.
 * - Creates tables if not exist
 * - Seeds demo data on first boot
 */
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import bcrypt from 'bcryptjs';
import { randomUUID } from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '../../data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}
const DB_PATH = path.join(DATA_DIR, 'polyglot.db');

export const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

/**
 * Schema migration (idempotent)
 */
export function migrate() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      nickname TEXT NOT NULL,
      avatar_color TEXT NOT NULL,
      target_lang TEXT NOT NULL DEFAULT 'en',
      level TEXT NOT NULL DEFAULT 'A1',
      xp INTEGER NOT NULL DEFAULT 0,
      streak INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      lang TEXT NOT NULL,
      level TEXT NOT NULL,
      title TEXT NOT NULL,
      subtitle TEXT,
      cover TEXT,
      topic TEXT,
      popularity INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS chapters (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL,
      title TEXT NOT NULL,
      duration INTEGER NOT NULL,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS enrollments (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      course_id TEXT NOT NULL,
      progress INTEGER DEFAULT 0,
      enrolled_at TEXT NOT NULL,
      UNIQUE (user_id, course_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS progress (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      module TEXT NOT NULL,
      score INTEGER NOT NULL,
      xp_gained INTEGER NOT NULL,
      meta TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS posts (
      id TEXT PRIMARY KEY,
      author_id TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      tag TEXT,
      likes INTEGER DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS post_likes (
      post_id TEXT NOT NULL,
      user_id TEXT NOT NULL,
      PRIMARY KEY (post_id, user_id),
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS achievements (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      icon TEXT NOT NULL,
      threshold INTEGER NOT NULL,
      metric TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS achievement_unlock (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      achievement_id TEXT NOT NULL,
      unlocked_at TEXT NOT NULL,
      UNIQUE (user_id, achievement_id),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (achievement_id) REFERENCES achievements(id) ON DELETE CASCADE
    );
  `);
}

/**
 * Seed demo data
 */
export function seed() {
  const userCount = db.prepare('SELECT COUNT(*) as c FROM users').get() as { c: number };
  if (userCount.c > 0) return;

  // Demo accounts
  const demoUser = {
    id: randomUUID(),
    email: 'demo@polyglot.path',
    password_hash: bcrypt.hashSync('demo1234', 10),
    nickname: 'Akira',
    avatar_color: '#FF6B4A',
    target_lang: 'ja',
    level: 'A2',
    xp: 1240,
    streak: 7,
    created_at: new Date().toISOString(),
  };
  const user2 = {
    id: randomUUID(),
    email: 'sora@polyglot.path',
    password_hash: bcrypt.hashSync('sora1234', 10),
    nickname: 'Sora',
    avatar_color: '#7C5CFF',
    target_lang: 'ko',
    level: 'B1',
    xp: 820,
    streak: 3,
    created_at: new Date().toISOString(),
  };
  const user3 = {
    id: randomUUID(),
    email: 'mei@polyglot.path',
    password_hash: bcrypt.hashSync('mei1234', 10),
    nickname: 'Mei',
    avatar_color: '#E94B6A',
    target_lang: 'en',
    level: 'B2',
    xp: 2160,
    streak: 14,
    created_at: new Date().toISOString(),
  };
  const insertUser = db.prepare(`
    INSERT INTO users (id, email, password_hash, nickname, avatar_color, target_lang, level, xp, streak, created_at)
    VALUES (@id, @email, @password_hash, @nickname, @avatar_color, @target_lang, @level, @xp, @streak, @created_at)
  `);
  [demoUser, user2, user3].forEach((u) => insertUser.run(u));

  // Courses
  const courses = [
    { id: 'en-a1-1', lang: 'en', level: 'A1', title: 'English Foundations', subtitle: 'Greetings, alphabets, and the first 200 words', topic: 'Foundations', cover: 'en' },
    { id: 'en-b1-1', lang: 'en', level: 'B1', title: 'Confident Conversations', subtitle: 'Speak fluently about work, travel, and ideas', topic: 'Speaking', cover: 'en' },
    { id: 'ja-a1-1', lang: 'ja', level: 'A1', title: 'Hiragana & First Phrases', subtitle: 'Master the 46 hiragana characters and survive in Tokyo', topic: 'Foundations', cover: 'ja' },
    { id: 'ja-b1-1', lang: 'ja', level: 'B1', title: 'JLPT N4 Bridge', subtitle: 'Kanji basics, grammar patterns, and natural flow', topic: 'Grammar', cover: 'ja' },
    { id: 'ko-a1-1', lang: 'ko', level: 'A1', title: 'Hangul Kickstart', subtitle: 'Read the Korean alphabet in 7 days', topic: 'Foundations', cover: 'ko' },
    { id: 'ko-b1-1', lang: 'ko', level: 'B1', title: 'K-Drama Dialogue Lab', subtitle: 'Speak the way idols do — natural, casual Korean', topic: 'Speaking', cover: 'ko' },
  ];
  const insertCourse = db.prepare(`
    INSERT INTO courses (id, lang, level, title, subtitle, cover, topic, popularity)
    VALUES (@id, @lang, @level, @title, @subtitle, @cover, @topic, @popularity)
  `);
  courses.forEach((c, i) => insertCourse.run({ ...c, popularity: 320 - i * 30 }));

  // Chapters
  const chapterMap: Record<string, { title: string; duration: number }[]> = {
    'en-a1-1': [
      { title: 'Hello, World', duration: 12 },
      { title: 'Pronunciation Basics', duration: 18 },
      { title: 'Everyday Greetings', duration: 20 },
      { title: 'Numbers 1–100', duration: 15 },
    ],
    'en-b1-1': [
      { title: 'Small Talk Mastery', duration: 22 },
      { title: 'Workplace English', duration: 28 },
      { title: 'Travel & Directions', duration: 20 },
      { title: 'Storytelling', duration: 25 },
    ],
    'ja-a1-1': [
      { title: 'Hiragana あ–ん', duration: 30 },
      { title: 'Self-Introductions', duration: 15 },
      { title: 'Cafe & Restaurant', duration: 20 },
      { title: 'Counting 1–10', duration: 12 },
    ],
    'ja-b1-1': [
      { title: 'Kanji 100', duration: 35 },
      { title: 'て-form & Requests', duration: 25 },
      { title: 'Casual vs. Polite', duration: 20 },
      { title: 'Mini Skits', duration: 30 },
    ],
    'ko-a1-1': [
      { title: 'Hangul Consonants', duration: 25 },
      { title: 'Hangul Vowels', duration: 20 },
      { title: 'First Sentences', duration: 18 },
      { title: 'Yes, No, Please', duration: 12 },
    ],
    'ko-b1-1': [
      { title: 'K-Drama Greetings', duration: 20 },
      { title: 'Casual Speech Levels', duration: 25 },
      { title: 'Opinions & Feelings', duration: 28 },
      { title: 'Idol-style Slang', duration: 22 },
    ],
  };
  const insertChapter = db.prepare(`
    INSERT INTO chapters (id, course_id, title, duration, sort_order)
    VALUES (?, ?, ?, ?, ?)
  `);
  Object.entries(chapterMap).forEach(([courseId, list]) => {
    list.forEach((ch, i) => {
      insertChapter.run(randomUUID(), courseId, ch.title, ch.duration, i);
    });
  });

  // Achievements
  const achievements = [
    { id: 'first-word', title: 'First Spark', description: 'Learn your very first word', icon: 'sparkles', threshold: 1, metric: 'words' },
    { id: 'word-50', title: 'Word Collector', description: 'Master 50 words', icon: 'book', threshold: 50, metric: 'words' },
    { id: 'word-200', title: 'Lexicon Hero', description: 'Reach 200 words learned', icon: 'library', threshold: 200, metric: 'words' },
    { id: 'streak-3', title: 'On a Roll', description: 'Maintain a 3-day streak', icon: 'flame', threshold: 3, metric: 'streak' },
    { id: 'streak-7', title: 'Week Warrior', description: 'Maintain a 7-day streak', icon: 'flame', threshold: 7, metric: 'streak' },
    { id: 'xp-500', title: 'Apprentice', description: 'Earn 500 XP', icon: 'star', threshold: 500, metric: 'xp' },
    { id: 'xp-1500', title: 'Adept Linguist', description: 'Earn 1,500 XP', icon: 'trophy', threshold: 1500, metric: 'xp' },
    { id: 'xp-3000', title: 'Polyglot Soul', description: 'Earn 3,000 XP', icon: 'crown', threshold: 3000, metric: 'xp' },
    { id: 'speak-10', title: 'Voice Found', description: 'Complete 10 speaking drills', icon: 'mic', threshold: 10, metric: 'speaking' },
    { id: 'listen-10', title: 'Sharp Ears', description: 'Complete 10 listening drills', icon: 'headphones', threshold: 10, metric: 'listening' },
    { id: 'grammar-10', title: 'Grammar Geek', description: 'Complete 10 grammar drills', icon: 'puzzle', threshold: 10, metric: 'grammar' },
    { id: 'social-butterfly', title: 'Community Voice', description: 'Publish your first post', icon: 'message', threshold: 1, metric: 'posts' },
  ];
  const insertAch = db.prepare(`INSERT INTO achievements (id, title, description, icon, threshold, metric) VALUES (?, ?, ?, ?, ?, ?)`);
  achievements.forEach((a) => insertAch.run(a.id, a.title, a.description, a.icon, a.threshold, a.metric));

  // Demo user's progress
  const insertProgress = db.prepare(`
    INSERT INTO progress (id, user_id, module, score, xp_gained, meta, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const now = Date.now();
  const dayMs = 86400000;
  for (let d = 6; d >= 0; d--) {
    const minutes = 10 + Math.floor(Math.random() * 35);
    const xp = minutes * 4;
    insertProgress.run(
      randomUUID(),
      demoUser.id,
      ['words', 'grammar', 'listening', 'speaking'][d % 4],
      70 + Math.floor(Math.random() * 25),
      xp,
      JSON.stringify({ minutes }),
      new Date(now - d * dayMs).toISOString(),
    );
  }

  // Community posts
  const insertPost = db.prepare(`
    INSERT INTO posts (id, author_id, title, content, tag, likes, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const posts = [
    { author: user2, title: 'How I survived 30 days of Korean only', content: 'Sharing my method — context immersion + shadowing 15 min a day.', tag: 'Korean' },
    { author: user3, title: 'The tiny tweak that fixed my Japanese pitch accent', content: 'I recorded myself reading the same paragraph for 7 days. Big difference.', tag: 'Japanese' },
    { author: demoUser, title: 'My first 100-day streak plan', content: 'Building a system, not motivation. Here is the routine I follow.', tag: 'Habits' },
    { author: user2, title: 'Best free resources for KIIP prep', content: 'A curated list of podcasts, textbooks and YouTube channels.', tag: 'Korean' },
    { author: user3, title: 'English tongue twister challenge 🌀', content: 'Drop your favorite twister below. I will start: "Unique New York".', tag: 'English' },
  ];
  posts.forEach((p, i) => {
    insertPost.run(randomUUID(), p.author.id, p.title, p.content, p.tag, 12 + i * 4, new Date(now - i * dayMs).toISOString());
  });
}

migrate();
seed();
