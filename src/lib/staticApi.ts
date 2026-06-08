/**
 * Static-mode local data store. Used when the backend API is not reachable
 * (e.g. when the app is deployed as a static site to GitHub Pages).
 *
 * - Seed data is embedded in the bundle (no fetch needed)
 * - Mutations persist to localStorage
 * - Mirrors the shape of the Express API responses
 */
import type {
  Achievement,
  Course,
  GrammarQuestion,
  ListeningItem,
  Post,
  Progress,
  Recommendation,
  User,
  WordCard,
} from '../../api/types';

// ---------- Embedded seed data (mirrors api/data/bank.ts + db seed) ----------

const wordBank: WordCard[] = [
  { id: 'w-en-1', word: 'serendipity', phonetic: '/ˌsɛrənˈdɪpɪti/', meaning: 'Pleasant surprise discovery', meaningLocal: '意外发现美好事物的运气', example: 'Meeting her in Tokyo was pure serendipity.', exampleTranslation: '在东京遇见她纯属机缘巧合。', lang: 'en' },
  { id: 'w-en-2', word: 'resilient', phonetic: '/rɪˈzɪliənt/', meaning: 'Able to recover quickly', meaningLocal: '有韧性的、能迅速恢复的', example: 'Kids are surprisingly resilient.', exampleTranslation: '孩子们韧性惊人。', lang: 'en' },
  { id: 'w-en-3', word: 'eloquent', phonetic: '/ˈɛləkwənt/', meaning: 'Fluent and persuasive', meaningLocal: '雄辩的、有说服力的', example: 'Her eloquent speech moved the audience.', exampleTranslation: '她雄辩的演讲打动了观众。', lang: 'en' },
  { id: 'w-ja-1', word: '頑張る', phonetic: 'がんばる (ganbaru)', meaning: 'To persevere / do your best', meaningLocal: '努力、坚持', example: '明日も頑張ろう！', exampleTranslation: '明天也一起加油吧！', lang: 'ja' },
  { id: 'w-ja-2', word: '縁', phonetic: 'えん (en)', meaning: 'Fate / connection', meaningLocal: '缘分、羁绊', example: '彼との出会いは縁だ。', exampleTranslation: '和他的相遇是缘分。', lang: 'ja' },
  { id: 'w-ja-3', word: '懐かしい', phonetic: 'なつかしい (natsukashii)', meaning: 'Nostalgic', meaningLocal: '怀念的', example: 'この歌を聴くと懐かしい気持ちになる。', exampleTranslation: '听到这首歌就会有种怀念的感觉。', lang: 'ja' },
  { id: 'w-ko-1', word: '정', phonetic: 'jeong', meaning: 'Affection / deep bond', meaningLocal: '情谊、感情', example: '오랜 친구와의 정이 깊어졌어.', exampleTranslation: '和老朋友的感情更深了。', lang: 'ko' },
  { id: 'w-ko-2', word: '눈치', phonetic: 'nunchi', meaning: 'Social awareness / tact', meaningLocal: '眼力见、察言观色', example: '눈치가 빠르다.', exampleTranslation: '眼力见很快（机灵）。', lang: 'ko' },
  { id: 'w-ko-3', word: '힙하다', phonetic: 'hiphada', meaning: 'Cool / trendy', meaningLocal: '时髦、很酷', example: '이 노래 너무 힙하다!', exampleTranslation: '这首歌太酷了！', lang: 'ko' },
];

const grammarBank: GrammarQuestion[] = [
  { id: 'g-en-1', prompt: 'If I ___ more time, I would travel the world.', translation: '如果我有更多时间，我会去环游世界。', options: ['have', 'had', 'will have', 'having'], answer: 1, explain: '虚拟语气用过去式：If I had…', lang: 'en' },
  { id: 'g-en-2', prompt: 'She has been working here ___ 2019.', translation: '她从 2019 年起就在这里工作。', options: ['for', 'since', 'from', 'during'], answer: 1, explain: 'since 接时间点，for 接时间段。', lang: 'en' },
  { id: 'g-ja-1', prompt: '昨日、友達と映画を___。', translation: '昨天和朋友一起看了电影。', options: ['見ます', '見ました', '見て', '見る'], answer: 1, explain: '过去时使用「見ました」。', lang: 'ja' },
  { id: 'g-ja-2', prompt: '駅まで___ください。', translation: '请走到车站。', options: ['歩いて', '歩く', '歩いた', '歩きます'], answer: 0, explain: '请求句型「～てください」用 te-form。', lang: 'ja' },
  { id: 'g-ko-1', prompt: '저는 한국 음식을 ___ 좋아합니다.', translation: '我很喜欢韩国料理。', options: ['매우', '잘', '안', '다시'], answer: 0, explain: '「매우」表示"非常"。', lang: 'ko' },
  { id: 'g-ko-2', prompt: '내일 비가 ___ 수 있어요.', translation: '明天可能会下雨。', options: ['오', '와', '올', '오는'], answer: 2, explain: '「-을 수 있다」表示可能性，用将来时词干。', lang: 'ko' },
];

const listeningBank: ListeningItem[] = [
  { id: 'l-en-1', audioText: 'I usually wake up at six and read for half an hour.', translation: '我通常 6 点起床，读半小时书。', question: 'When does the speaker wake up?', options: ['5:00', '6:00', '6:30', '7:00'], answer: 1, lang: 'en' },
  { id: 'l-en-2', audioText: 'The package will arrive on Friday afternoon.', translation: '包裹会在周五下午到达。', question: 'When will the package arrive?', options: ['Thursday morning', 'Friday afternoon', 'Saturday evening', 'Friday morning'], answer: 1, lang: 'en' },
  { id: 'l-ja-1', audioText: '明日、東京に行きます。新幹線で行くつもりです。', translation: '明天去东京，打算坐新干线。', question: '何で行きますか？', options: ['飛行機', '新幹線', '車', 'バス'], answer: 1, lang: 'ja' },
  { id: 'l-ja-2', audioText: '昨日の夜、友だちとラーメンを食べました。', translation: '昨晚和朋友吃了拉面。', question: '何を食べましたか？', options: ['寿司', 'カレー', 'ラーメン', 'うどん'], answer: 2, lang: 'ja' },
  { id: 'l-ko-1', audioText: '저는 주말에 보통 영화를 봅니다.', translation: '我周末一般会看电影。', question: '주말에 무엇을 합니까?', options: ['음악을 듣습니다', '영화를 봅니다', '공부합니다', '운동합니다'], answer: 1, lang: 'ko' },
  { id: 'l-ko-2', audioText: '지금 밖에 비가 와요. 우산을 가져가세요.', translation: '现在外面下雨，请带把伞。', question: '날씨가 어떻습니까?', options: ['맑습니다', '바람이 봅니다', '비가 옵니다', '눈이 옵니다'], answer: 2, lang: 'ko' },
];

const seedCourses: Course[] = [
  {
    id: 'en-a1-1', lang: 'en', level: 'A1', title: 'English Foundations', subtitle: 'Greetings, alphabets, and the first 200 words',
    cover: 'en', topic: 'Foundations', popularity: 320,
    chapters: [
      { id: 'c1', title: 'Hello, World', duration: 12, status: 'doing' },
      { id: 'c2', title: 'Pronunciation Basics', duration: 18, status: 'todo' },
      { id: 'c3', title: 'Everyday Greetings', duration: 20, status: 'todo' },
      { id: 'c4', title: 'Numbers 1–100', duration: 15, status: 'todo' },
    ],
  },
  {
    id: 'en-b1-1', lang: 'en', level: 'B1', title: 'Confident Conversations', subtitle: 'Speak fluently about work, travel, and ideas',
    cover: 'en', topic: 'Speaking', popularity: 290,
    chapters: [
      { id: 'c5', title: 'Small Talk Mastery', duration: 22, status: 'todo' },
      { id: 'c6', title: 'Workplace English', duration: 28, status: 'todo' },
      { id: 'c7', title: 'Travel & Directions', duration: 20, status: 'todo' },
      { id: 'c8', title: 'Storytelling', duration: 25, status: 'todo' },
    ],
  },
  {
    id: 'ja-a1-1', lang: 'ja', level: 'A1', title: 'Hiragana & First Phrases', subtitle: 'Master the 46 hiragana characters and survive in Tokyo',
    cover: 'ja', topic: 'Foundations', popularity: 260,
    chapters: [
      { id: 'c9', title: 'Hiragana あ–ん', duration: 30, status: 'doing' },
      { id: 'c10', title: 'Self-Introductions', duration: 15, status: 'todo' },
      { id: 'c11', title: 'Cafe & Restaurant', duration: 20, status: 'todo' },
      { id: 'c12', title: 'Counting 1–10', duration: 12, status: 'todo' },
    ],
  },
  {
    id: 'ja-b1-1', lang: 'ja', level: 'B1', title: 'JLPT N4 Bridge', subtitle: 'Kanji basics, grammar patterns, and natural flow',
    cover: 'ja', topic: 'Grammar', popularity: 230,
    chapters: [
      { id: 'c13', title: 'Kanji 100', duration: 35, status: 'todo' },
      { id: 'c14', title: 'て-form & Requests', duration: 25, status: 'todo' },
      { id: 'c15', title: 'Casual vs. Polite', duration: 20, status: 'todo' },
      { id: 'c16', title: 'Mini Skits', duration: 30, status: 'todo' },
    ],
  },
  {
    id: 'ko-a1-1', lang: 'ko', level: 'A1', title: 'Hangul Kickstart', subtitle: 'Read the Korean alphabet in 7 days',
    cover: 'ko', topic: 'Foundations', popularity: 200,
    chapters: [
      { id: 'c17', title: 'Hangul Consonants', duration: 25, status: 'doing' },
      { id: 'c18', title: 'Hangul Vowels', duration: 20, status: 'todo' },
      { id: 'c19', title: 'First Sentences', duration: 18, status: 'todo' },
      { id: 'c20', title: 'Yes, No, Please', duration: 12, status: 'todo' },
    ],
  },
  {
    id: 'ko-b1-1', lang: 'ko', level: 'B1', title: 'K-Drama Dialogue Lab', subtitle: 'Speak the way idols do — natural, casual Korean',
    cover: 'ko', topic: 'Speaking', popularity: 170,
    chapters: [
      { id: 'c21', title: 'K-Drama Greetings', duration: 20, status: 'todo' },
      { id: 'c22', title: 'Casual Speech Levels', duration: 25, status: 'todo' },
      { id: 'c23', title: 'Opinions & Feelings', duration: 28, status: 'todo' },
      { id: 'c24', title: 'Idol-style Slang', duration: 22, status: 'todo' },
    ],
  },
];

const seedPosts: Post[] = [
  { id: 'p1', authorId: 'demo-sora', authorName: 'Sora', authorColor: '#7C5CFF', title: 'How I survived 30 days of Korean only', content: 'Sharing my method — context immersion + shadowing 15 min a day.', tag: 'Korean', likes: 12, liked: false, createdAt: new Date(Date.now() - 6 * 86400000).toISOString() },
  { id: 'p2', authorId: 'demo-mei', authorName: 'Mei', authorColor: '#E94B6A', title: 'The tiny tweak that fixed my Japanese pitch accent', content: 'I recorded myself reading the same paragraph for 7 days. Big difference.', tag: 'Japanese', likes: 16, liked: false, createdAt: new Date(Date.now() - 5 * 86400000).toISOString() },
  { id: 'p3', authorId: 'demo-akira', authorName: 'Akira', authorColor: '#FF6B4A', title: 'My first 100-day streak plan', content: 'Building a system, not motivation. Here is the routine I follow.', tag: 'Habits', likes: 20, liked: false, createdAt: new Date(Date.now() - 4 * 86400000).toISOString() },
  { id: 'p4', authorId: 'demo-sora', authorName: 'Sora', authorColor: '#7C5CFF', title: 'Best free resources for KIIP prep', content: 'A curated list of podcasts, textbooks and YouTube channels.', tag: 'Korean', likes: 24, liked: false, createdAt: new Date(Date.now() - 3 * 86400000).toISOString() },
  { id: 'p5', authorId: 'demo-mei', authorName: 'Mei', authorColor: '#E94B6A', title: 'English tongue twister challenge', content: 'Drop your favorite twister below. I will start: "Unique New York".', tag: 'English', likes: 28, liked: false, createdAt: new Date(Date.now() - 2 * 86400000).toISOString() },
];

type SeedAchievement = Omit<Achievement, 'unlocked' | 'unlockedAt' | 'progress'> & { metric: string };

const seedAchievements: SeedAchievement[] = [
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

// ---------- Persistence layer ----------

const STORAGE_KEYS = {
  user: 'pp:user',
  progress: 'pp:progress',
  posts: 'pp:posts',
  unlocked: 'pp:achievements',
  customUser: 'pp:customUser',
} as const;

type ProgressEntry = {
  id: string;
  module: 'words' | 'grammar' | 'speaking' | 'listening';
  score: number;
  xp: number;
  minutes: number;
  createdAt: string;
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore
  }
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

// ---------- Public API (mirrors the Express routes) ----------

export const staticApi = {
  // Auth
  register(payload: { email: string; password: string; nickname: string; targetLang: 'en' | 'ja' | 'ko' }): { user: User; token: string } {
    const colors = ['#FF6B4A', '#E94B6A', '#7C5CFF', '#5CD8FF', '#F5C66A'];
    const user: User = {
      id: uid(),
      email: payload.email,
      nickname: payload.nickname,
      avatarColor: colors[Math.floor(Math.random() * colors.length)],
      targetLang: payload.targetLang,
      level: 'A1',
      xp: 0,
      streak: 0,
      createdAt: new Date().toISOString(),
    };
    save(STORAGE_KEYS.customUser, user);
    return { user, token: 'user' };
  },

  login(payload: { email: string; password: string }): { user: User; token: string } {
    const stored = load<User | null>(STORAGE_KEYS.customUser, null);
    if (stored && stored.email === payload.email) {
      return { user: stored, token: 'user' };
    }
    // Demo account
    if (payload.email === 'demo@polyglot.path' && payload.password === 'demo1234') {
      return {
        user: {
          id: 'demo-akira',
          email: 'demo@polyglot.path',
          nickname: 'Akira',
          avatarColor: '#FF6B4A',
          targetLang: 'ja',
          level: 'A2',
          xp: 1240,
          streak: 7,
          createdAt: new Date().toISOString(),
        },
        token: 'demo',
      };
    }
    throw new Error('Invalid email or password. Try demo@polyglot.path / demo1234 or create a new account.');
  },

  me(token: string | null): User {
    if (!token) throw new Error('Not authenticated');
    if (token === 'demo') {
      return {
        id: 'demo-akira',
        email: 'demo@polyglot.path',
        nickname: 'Akira',
        avatarColor: '#FF6B4A',
        targetLang: 'ja',
        level: 'A2',
        xp: 1240,
        streak: 7,
        createdAt: new Date().toISOString(),
      };
    }
    const user = load<User | null>(STORAGE_KEYS.customUser, null);
    if (!user) throw new Error('Not authenticated');
    return user;
  },

  // Courses
  courses(): Course[] {
    return seedCourses;
  },

  course(id: string): Course {
    const c = seedCourses.find((x) => x.id === id);
    if (!c) throw new Error('Course not found');
    return c;
  },

  // Learn
  learnWords(): WordCard[] {
    return wordBank;
  },
  learnGrammar(): GrammarQuestion[] {
    return grammarBank;
  },
  learnListening(): ListeningItem[] {
    return listeningBank;
  },
  learnSpeaking(): WordCard[] {
    return wordBank.slice(0, 6);
  },

  // Progress
  submitProgress(payload: { module: 'words' | 'grammar' | 'speaking' | 'listening'; score: number; xp: number; minutes: number }) {
    const entries = load<ProgressEntry[]>(STORAGE_KEYS.progress, []);
    entries.unshift({
      id: uid(),
      module: payload.module,
      score: payload.score,
      xp: payload.xp,
      minutes: payload.minutes,
      createdAt: new Date().toISOString(),
    });
    // keep last 200
    save(STORAGE_KEYS.progress, entries.slice(0, 200));

    // Update achievements
    const unlocks = load<Record<string, string>>(STORAGE_KEYS.unlocked, {});
    const user = this.me(localStorage.getItem('pp_token') === 'demo' ? 'demo' : (localStorage.getItem('pp_token')));
    const newXp = user.xp + payload.xp;
    let newLevel = user.level;
    if (newXp >= 3000) newLevel = 'C1';
    else if (newXp >= 2000) newLevel = 'B2';
    else if (newXp >= 1200) newLevel = 'B1';
    else if (newXp >= 500) newLevel = 'A2';

    const counts = {
      words: entries.filter((e) => e.module === 'words').length,
      grammar: entries.filter((e) => e.module === 'grammar').length,
      speaking: entries.filter((e) => e.module === 'speaking').length,
      listening: entries.filter((e) => e.module === 'listening').length,
    };

    if (counts.words >= 1) unlocks['first-word'] = new Date().toISOString();
    if (counts.words >= 50) unlocks['word-50'] = new Date().toISOString();
    if (counts.words >= 200) unlocks['word-200'] = new Date().toISOString();
    if (user.streak >= 3) unlocks['streak-3'] = new Date().toISOString();
    if (user.streak >= 7) unlocks['streak-7'] = new Date().toISOString();
    if (newXp >= 500) unlocks['xp-500'] = new Date().toISOString();
    if (newXp >= 1500) unlocks['xp-1500'] = new Date().toISOString();
    if (newXp >= 3000) unlocks['xp-3000'] = new Date().toISOString();
    if (counts.speaking >= 10) unlocks['speak-10'] = new Date().toISOString();
    if (counts.listening >= 10) unlocks['listen-10'] = new Date().toISOString();
    if (counts.grammar >= 10) unlocks['grammar-10'] = new Date().toISOString();
    save(STORAGE_KEYS.unlocked, unlocks);

    return { xp: newXp, level: newLevel };
  },

  progress(user: User): Progress {
    const entries = load<ProgressEntry[]>(STORAGE_KEYS.progress, []);
    const now = Date.now();
    const dayMs = 86400000;
    const weekMinutes = Array(7).fill(0);
    let minutesToday = 0;
    let wordsLearned = 0;
    const moduleDistribution: Progress['moduleDistribution'] = { words: 0, grammar: 0, speaking: 0, listening: 0 };
    entries.forEach((r) => {
      const age = (now - new Date(r.createdAt).getTime()) / dayMs;
      if (age < 7) {
        const dayIdx = 6 - Math.floor(age);
        if (dayIdx >= 0 && dayIdx < 7) weekMinutes[dayIdx] += r.minutes;
      }
      if (age < 1) minutesToday += r.minutes;
      if (r.module === 'words') wordsLearned += 1;
      moduleDistribution[r.module] += r.minutes;
    });

    return {
      totalXp: user.xp,
      streak: user.streak,
      wordsLearned,
      minutesToday,
      weekMinutes,
      moduleDistribution,
    };
  },

  achievements(user: User): Achievement[] {
    const entries = load<ProgressEntry[]>(STORAGE_KEYS.progress, []);
    const unlocks = load<Record<string, string>>(STORAGE_KEYS.unlocked, {});
    const counts = {
      words: entries.filter((e) => e.module === 'words').length,
      grammar: entries.filter((e) => e.module === 'grammar').length,
      speaking: entries.filter((e) => e.module === 'speaking').length,
      listening: entries.filter((e) => e.module === 'listening').length,
      posts: load<Post[]>(STORAGE_KEYS.posts, []).filter((p) => p.authorId === user.id).length,
    };

    const metricValue: Record<string, number> = {
      xp: user.xp,
      streak: user.streak,
      words: counts.words,
      speaking: counts.speaking,
      listening: counts.listening,
      grammar: counts.grammar,
      posts: counts.posts,
    };

    return seedAchievements.map((a) => {
      const value = metricValue[a.metric] ?? 0;
      const unlocked = !!unlocks[a.id];
      return {
        ...a,
        unlocked,
        unlockedAt: unlocks[a.id],
        progress: Math.min(value, a.threshold),
        threshold: a.threshold,
      };
    });
  },

  recommend(user: User): Recommendation {
    const day = new Date().getDate();
    const w = wordBank.filter((x) => x.lang === user.targetLang);
    const g = grammarBank.filter((x) => x.lang === user.targetLang);
    const l = listeningBank.filter((x) => x.lang === user.targetLang);
    const dailyWord = w[day % w.length] ?? wordBank[0];
    const dailyGrammar = g[day % g.length] ?? grammarBank[0];
    const dailyListening = l[day % l.length] ?? listeningBank[0];
    const courseRow = seedCourses
      .filter((c) => c.lang === user.targetLang)
      .sort((a, b) => b.popularity - a.popularity)[0];
    const reasonMap: Record<string, string> = {
      en: `Today's plan sharpens your everyday English — 1 word, 1 grammar, 1 listening.`,
      ja: `今日のメニュー：単語・文法・ヒアリング各1問ずつ、集中して取り組みましょう。`,
      ko: `오늘의 추천: 어휘 1개, 문법 1개, 듣기 1개. 짧지만 강도 있게!`,
    };
    return {
      dailyWord,
      dailyGrammar,
      dailyListening,
      suggestedCourseId: courseRow?.id ?? 'en-a1-1',
      reason: reasonMap[user.targetLang] ?? reasonMap.en,
    };
  },

  // Community
  posts(userId: string): Post[] {
    const customPosts = load<Post[]>(STORAGE_KEYS.posts, []);
    return [...customPosts, ...seedPosts].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  },

  createPost(payload: { authorId: string; authorName: string; authorColor: string; title: string; content: string; tag: string }): Post {
    const customPosts = load<Post[]>(STORAGE_KEYS.posts, []);
    const post: Post = {
      id: uid(),
      authorId: payload.authorId,
      authorName: payload.authorName,
      authorColor: payload.authorColor,
      title: payload.title,
      content: payload.content,
      tag: payload.tag,
      likes: 0,
      liked: false,
      createdAt: new Date().toISOString(),
    };
    customPosts.unshift(post);
    save(STORAGE_KEYS.posts, customPosts);
    return post;
  },

  toggleLike(postId: string): { likes: number; liked: boolean } {
    const customPosts = load<Post[]>(STORAGE_KEYS.posts, []);
    const custom = customPosts.find((p) => p.id === postId);
    if (custom) {
      custom.liked = !custom.liked;
      custom.likes += custom.liked ? 1 : -1;
      save(STORAGE_KEYS.posts, customPosts);
      return { likes: custom.likes, liked: custom.liked };
    }
    const seed = seedPosts.find((p) => p.id === postId);
    if (seed) {
      seed.liked = !seed.liked;
      seed.likes += seed.liked ? 1 : -1;
      return { likes: seed.likes, liked: seed.liked };
    }
    return { likes: 0, liked: false };
  },
};
