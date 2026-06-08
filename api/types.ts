/**
 * Shared types between client and server.
 */

export type Lang = 'en' | 'ja' | 'ko';
export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
export type Module = 'words' | 'grammar' | 'speaking' | 'listening';

export type ApiResponse<T> = {
  code: number;
  data: T;
  message?: string;
};

export type User = {
  id: string;
  email: string;
  nickname: string;
  avatarColor: string;
  targetLang: Lang;
  level: Level;
  xp: number;
  streak: number;
  createdAt: string;
};

export type Chapter = {
  id: string;
  title: string;
  duration: number;
  status: 'todo' | 'doing' | 'done';
};

export type Course = {
  id: string;
  lang: Lang;
  level: Level;
  title: string;
  subtitle: string;
  cover: Lang;
  topic: string;
  popularity: number;
  chapters: Chapter[];
  progress?: number;
};

export type WordCard = {
  id: string;
  word: string;
  phonetic: string;
  meaning: string;
  meaningLocal: string;
  example: string;
  exampleTranslation: string;
  lang: Lang;
};

export type GrammarQuestion = {
  id: string;
  prompt: string;
  translation: string;
  options: string[];
  answer: number;
  explain: string;
  lang: Lang;
};

export type ListeningItem = {
  id: string;
  audioText: string;
  translation: string;
  question: string;
  options: string[];
  answer: number;
  lang: Lang;
};

export type Progress = {
  totalXp: number;
  streak: number;
  wordsLearned: number;
  minutesToday: number;
  weekMinutes: number[];
  moduleDistribution: Record<Module, number>;
};

export type Recommendation = {
  dailyWord: WordCard;
  dailyGrammar: GrammarQuestion;
  dailyListening: ListeningItem;
  suggestedCourseId: string;
  reason: string;
};

export type Post = {
  id: string;
  authorId: string;
  authorName: string;
  authorColor: string;
  title: string;
  content: string;
  tag: string;
  likes: number;
  liked: boolean;
  createdAt: string;
};

export type Achievement = {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: string;
  progress: number;
  threshold: number;
};
