# Polyglot Path

> An immersive multi-language learning studio. English · Japanese · Korean — graded courses, daily drills, real progress, all in a single dark, contemplative interface.

![Status](https://img.shields.io/badge/status-MVP-7C5CFF?style=flat-square)
![Stack](https://img.shields.io/badge/stack-React%2018%20%2B%20Vite%20%2B%20Tailwind-FF6B4A?style=flat-square)
![Static](https://img.shields.io/badge/deploy-GitHub%20Pages-E94B6A?style=flat-square)

## What is this?

Polyglot Path is a small but carefully designed language-learning web app. It bundles:

- **Graded course library** — 6 courses (A1 / B1) across English, Japanese and Korean
- **Four interactive drills** — word flashcards, grammar MCQs, listening comprehension, speaking shadowing
- **Progress dashboard** — weekly minutes, drill-mix breakdown, XP / streak / level bar
- **Personalized daily path** — one word, one grammar, one listening recommended for your target language
- **Community & achievements** — tag-filtered post stream, 12 unlockable badges

The frontend runs in **two modes**:

| Mode | Backend | Persistence | Use case |
| --- | --- | --- | --- |
| `static` (default for builds) | none — data baked into bundle | `localStorage` | GitHub Pages, Vercel static, Netlify |
| `network` | Express + SQLite (included) | SQLite | Self-hosting with real persistence |

You can run it on GitHub Pages in under a minute using the included Actions workflow.

## Live demo

Once deployed, your site will be available at:
```
https://<your-github-username>.github.io/<your-repo-name>/
```
Use the demo account on the login screen:
- email: `demo@polyglot.path`
- password: `demo1234`

## Quick start — run locally

```bash
npm install
npm run dev          # starts Vite (5173) + Express (3001) concurrently
```

Then open <http://localhost:5173>.

## Static build (for GitHub Pages / any static host)

```bash
npm install
npm run build        # outputs ./dist
```

Deploy the contents of `./dist` to any static host. That's it.

## Deploy to GitHub Pages

1. Create a new repo on GitHub (private or public).
2. Push this folder.
3. In your repo settings → **Pages** → set **Source** to **GitHub Actions**.
4. The included workflow at `.github/workflows/deploy.yml` will:
   - install dependencies
   - run `npm run build` (which produces a static bundle)
   - publish the `dist/` folder to GitHub Pages
5. After ~1 minute your site is live at:
   ```
   https://<your-username>.github.io/<your-repo-name>/
   ```

> The workflow also copies `index.html` → `404.html` so client-side routes (`/learn/words`, `/community`, etc.) work after a hard refresh.

## Deploy manually (drag & drop)

If you don't want to set up GitHub Actions, you can simply:

```bash
npm install
npm run build
```

Then drag the `dist/` folder into Netlify Drop, Vercel, Cloudflare Pages, or any other static host.

## Project structure

```
.
├── api/                   # Express + SQLite backend (optional, only for self-hosting)
│   ├── routes/            # auth / courses / learn / progress / community
│   ├── db/                # schema + seed data
│   └── app.ts
├── src/
│   ├── components/        # Navbar / Footer / Toaster / cards
│   ├── pages/             # 11 fully-built pages
│   ├── lib/
│   │   ├── api.ts         # fetch client with static-mode routing
│   │   ├── staticApi.ts   # localStorage-backed in-browser API
│   │   └── utils.ts
│   └── store/             # Zustand stores
├── .github/workflows/     # GitHub Actions for Pages deploy
└── dist/                  # static build output
```

## Tech stack

- **React 18** + **TypeScript** + **Vite 6**
- **TailwindCSS 3** (custom design tokens: ink / cream / en / ja / ko / gold)
- **Zustand** for state, **React Router 7** for routing
- **Framer Motion** for entrance + hover micro-animations
- **Recharts** for the progress dashboard
- **lucide-react** for the icon set
- **Fraunces** (display) + **Manrope** (body) + **JetBrains Mono** (numerals)
- (optional backend) **Express 4** + **better-sqlite3** + **JWT** + **bcryptjs**

## Documentation

- [PRD.md](.trae/documents/PRD.md) — product requirements
- [TECHNICAL_ARCHITECTURE.md](.trae/documents/TECHNICAL_ARCHITECTURE.md) — architecture & data model

## License

MIT — fork it, learn from it, ship your own version.
