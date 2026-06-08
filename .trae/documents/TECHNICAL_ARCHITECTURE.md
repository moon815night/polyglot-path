# 技术架构文档 — Polyglot Path

## 1. 架构设计
平台采用前后端分离的单体仓库结构：React + Vite 提供前端，Express 提供轻量后端 API，使用 SQLite 作为本地持久化（避免外部依赖），并内置 mock 数据兜底，保证零配置可运行。

```mermaid
flowchart LR
  subgraph Frontend["前端 (React + Vite + Tailwind)"]
    UI["页面 UI 层"]
    Store["Zustand 状态管理"]
    Hooks["自定义 Hooks (useAuth/useProgress)"]
    Router["React Router 路由"]
  end

  subgraph Backend["后端 (Express + TypeScript)"]
    API["REST API 路由"]
    Service["业务逻辑层"]
    Repo["数据访问层 (better-sqlite3)"]
  end

  subgraph Data["数据层"]
    DB[("SQLite: users / courses / progress / posts / badges")]
  end

  UI --> Hooks --> Store
  UI --> Router
  Hooks -->|fetch/axios| API
  API --> Service --> Repo --> DB
```

## 2. 技术选型
- **前端**：React 18 + TypeScript + Vite + TailwindCSS 3 + Zustand + React Router 6 + lucide-react + Framer Motion（轻量动效）+ recharts（图表）。
- **后端**：Node.js + Express 4 + TypeScript + better-sqlite3 + bcryptjs（密码哈希）+ jsonwebtoken（JWT 鉴权）+ zod（参数校验）+ cors。
- **数据库**：SQLite（本地文件 `data/polyglot.db`），启动时自动迁移与种子数据。
- **初始化工具**：`vite-init`，模板 `react-express-ts`。
- **包管理**：默认 npm（环境未提供 pnpm）。

## 3. 路由定义

### 前端路由
| 路径 | 用途 |
|------|------|
| `/` | 首页 / 发现页 |
| `/login` | 登录 |
| `/register` | 注册 |
| `/courses` | 课程中心 |
| `/courses/:id` | 课程详情 |
| `/learn/:module` | 互动学习模块（words / grammar / speaking / listening） |
| `/progress` | 学习进度仪表盘 |
| `/community` | 社区话题流 |
| `/community/post/:id` | 话题详情 |
| `/achievements` | 成就墙 |
| `/profile` | 个人中心 / 推荐路径 |

### 后端 API（节选）
| 方法 | 路径 | 用途 |
|------|------|------|
| POST | `/api/auth/register` | 注册 |
| POST | `/api/auth/login` | 登录，返回 JWT |
| GET | `/api/auth/me` | 获取当前用户 |
| GET | `/api/courses` | 课程列表（支持 `lang`, `level`, `topic` 过滤） |
| GET | `/api/courses/:id` | 课程详情 |
| GET | `/api/learn/:module` | 拉取某模块训练题（单词 / 语法 / 听力） |
| POST | `/api/progress` | 提交训练结果，更新进度与经验 |
| GET | `/api/progress` | 获取个人学习数据 |
| GET | `/api/recommend` | 个性化推荐 |
| GET | `/api/community/posts` | 话题列表 |
| POST | `/api/community/posts` | 发帖 |
| POST | `/api/community/posts/:id/like` | 点赞 |
| GET | `/api/achievements` | 徽章列表与解锁状态 |

## 4. API 类型定义（节选）
```ts
// 通用响应
type ApiResponse<T> = { code: number; data: T; message?: string };

// 用户
type User = {
  id: string;
  email: string;
  nickname: string;
  avatarColor: string;
  targetLang: 'en' | 'ja' | 'ko';
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  xp: number;
  streak: number;
  createdAt: string;
};

// 课程
type Course = {
  id: string;
  lang: 'en' | 'ja' | 'ko';
  level: 'A1' | 'A2' | 'B1' | 'B2' | 'C1';
  title: string;
  subtitle: string;
  cover: string; // 渐变 CSS
  topic: string;
  chapters: { id: string; title: string; duration: number; status: 'todo' | 'doing' | 'done' }[];
  popularity: number;
};

// 训练题
type WordCard = { id: string; word: string; phonetic: string; meaning: string; example: string };
type GrammarQuestion = { id: string; prompt: string; options: string[]; answer: number; explain: string };
type ListeningItem = { id: string; audioText: string; question: string; options: string[]; answer: number };

// 进度
type Progress = {
  totalXp: number;
  streak: number;
  wordsLearned: number;
  minutesToday: number;
  weekMinutes: number[]; // 7 天
  moduleDistribution: Record<'words' | 'grammar' | 'speaking' | 'listening', number>;
};

// 推荐
type Recommendation = {
  dailyWord: WordCard;
  dailyGrammar: GrammarQuestion;
  dailyListening: ListeningItem;
  suggestedCourseId: string;
  reason: string;
};

// 社区
type Post = { id: string; authorId: string; title: string; content: string; tag: string; likes: number; createdAt: string };

// 成就
type Achievement = { id: string; title: string; description: string; icon: string; unlocked: boolean; unlockedAt?: string };
```

## 5. 服务端架构
```mermaid
flowchart LR
  Route["Express Router"] --> Middleware["JWT 鉴权 + Zod 校验"]
  Middleware --> Controller["Controller"]
  Controller --> Service["Service 业务逻辑"]
  Service --> Repo["Repository"]
  Repo --> DB[("SQLite")]
```

- **Controller**：处理 HTTP 入参出参，不含业务逻辑。
- **Service**：聚合多表操作、计算经验值、生成推荐。
- **Repository**：封装 SQL，便于测试。
- **Middleware**：JWT 解析、`requireAuth`、统一错误处理。

## 6. 数据模型

### 6.1 ER 图
```mermaid
erDiagram
  USER ||--o{ PROGRESS : has
  USER ||--o{ POST : writes
  USER ||--o{ ACHIEVEMENT_UNLOCK : earns
  COURSE ||--o{ CHAPTER : contains
  USER ||--o{ COURSE_ENROLL : enrolls
  POST ||--o{ COMMENT : has

  USER {
    string id PK
    string email
    string password_hash
    string nickname
    string avatar_color
    string target_lang
    string level
    int xp
    int streak
    datetime created_at
  }
  COURSE {
    string id PK
    string lang
    string level
    string title
    string subtitle
    string cover
    string topic
    int popularity
  }
  CHAPTER {
    string id PK
    string course_id FK
    string title
    int duration
  }
  PROGRESS {
    string id PK
    string user_id FK
    string module
    int score
    int xp_gained
    datetime created_at
  }
  POST {
    string id PK
    string author_id FK
    string title
    string content
    string tag
    int likes
    datetime created_at
  }
  ACHIEVEMENT_UNLOCK {
    string id PK
    string user_id FK
    string achievement_id
    datetime unlocked_at
  }
```

### 6.2 建表 SQL（节选）
```sql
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
  FOREIGN KEY (course_id) REFERENCES courses(id)
);

CREATE TABLE IF NOT EXISTS progress (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  module TEXT NOT NULL,
  score INTEGER NOT NULL,
  xp_gained INTEGER NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  author_id TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  tag TEXT,
  likes INTEGER DEFAULT 0,
  created_at TEXT NOT NULL,
  FOREIGN KEY (author_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS achievement_unlock (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  achievement_id TEXT NOT NULL,
  unlocked_at TEXT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

### 6.3 种子数据
- 6 门课程（每语种 2 门：A1、B1 各一），每门 4 个章节。
- 6 个互动训练示例：3 套单词卡、3 套语法题、3 套听力题。
- 5 条社区帖子 + 3 个示例用户。
- 12 个成就徽章定义。

## 7. 关键设计决策
1. **零外部依赖**：SQLite + better-sqlite3 文件型数据库，无需 Docker / 外部服务即可运行。
2. **本地鉴权**：JWT + bcryptjs，secret 写入 `.env`，本地演示默认账号 `demo@polyglot.path / demo1234`。
3. **种子数据优先**：即使空库，前端也能看到完整体验；登录后所有操作可写入并持久化。
4. **沉浸式视觉**：通过深色主题、衬线大标题、动态渐变光斑、缓动动效构建"夜间自习室"氛围。
5. **可扩展性**：Service / Repository 分层 + Zod 校验，方便后续替换为 PostgreSQL 与真实推荐算法。
