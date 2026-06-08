# Polyglot Path — 上传与部署速查

本文档说明如何将 `/workspace/` 下的产物上传到 GitHub 并部署为可访问的网页。

## 📦 产物清单

| 文件 | 大小 | 用途 |
| --- | --- | --- |
| `polyglot-path-source.zip` | ~155 KB | 完整源代码（含后端、可重新构建） |
| `polyglot-path-static.zip` | ~273 KB | 预构建的静态站点（解包后直接上传到任意静态托管） |
| `polyglot-path.bundle` | ~1.1 MB | Git bundle（含完整历史），`git clone` 后直接推送 |
| `dist/` | ~64 KB | 静态站点构建产物（已在仓库内） |

## 🚀 方式 A：使用 git bundle（最推荐）

```bash
# 1. 在本地克隆 bundle
git clone /path/to/polyglot-path.bundle polyglot-path
cd polyglot-path

# 2. 在 GitHub 网页上创建新仓库（私有 / 公开均可）
#    例如: https://github.com/<your-username>/polyglot-path

# 3. 关联远程并推送
git remote add origin git@github.com:<your-username>/polyglot-path.git
git push -u origin main
```

> 推送后，访问仓库的 **Settings → Pages → Source = GitHub Actions**，等待 Actions 跑完即可看到网站。

## 🚀 方式 B：使用 source zip

```bash
# 1. 解压源代码
unzip polyglot-path-source.zip -d polyglot-path
cd polyglot-path

# 2. 初始化 git 并提交
git init
git add .
git commit -m "Initial commit: Polyglot Path"

# 3. 关联远程并推送
git remote add origin git@github.com:<your-username>/polyglot-path.git
git branch -M main
git push -u origin main
```

## 🚀 方式 C：使用 static zip（最快上线）

把 `polyglot-path-static.zip` 解压后，把 `dist/` 里的内容直接拖到：

- **Netlify Drop**：<https://app.netlify.com/drop>
- **Vercel**：`vercel deploy` 命令行
- **Cloudflare Pages**：<https://pages.cloudflare.com/>
- **GitHub Pages**（手动）：上传到 `gh-pages` 分支

> 不想用 GitHub Actions？也可以直接把 `dist/` 的内容提交到 `gh-pages` 分支，仓库 Settings → Pages → Source 选 `gh-pages` 即可。

## 🌐 部署后访问

部署完成后，你的网站将在：
```
https://<your-username>.github.io/<your-repo-name>/
```

可访问。登录页有演示账号：
- email: `demo@polyglot.path`
- password: `demo1234`

## ⚙️ 部署工作流做了什么

`.github/workflows/deploy.yml` 在每次 push 到 main 时：

1. 安装依赖（`npm ci`）
2. 跑 `npm run build`，生成 `dist/`
3. 把 `dist/index.html` 复制为 `dist/404.html`（SPA 路由兜底）
4. 用官方 `actions/deploy-pages` 发布到 GitHub Pages

通常 1 分钟内完成。

## 🆘 故障排查

| 现象 | 原因 | 解决 |
| --- | --- | --- |
| 部署后页面 404 | Pages 源选错 | Settings → Pages → Source 选 **GitHub Actions** |
| 路由刷新后白屏 | SPA 路由没兜底 | 已自动生成 `404.html`，如果仍有问题将 `404.html` 重新拷贝 |
| 资源 404 | `base` 路径不匹配 | 已使用相对路径 `./`，理论上没问题 |
| Actions 失败 | 缓存或权限 | 在 Settings → Actions → General → Workflow permissions 选 Read and write permissions |

## 📂 项目结构（推送后仓库内）

```
polyglot-path/
├── .github/workflows/deploy.yml   ← 自动部署
├── api/                           ← 可选后端（用于自托管）
├── src/                           ← React 前端源码
├── public/                        ← 静态资源
├── dist/                          ← 预构建产物
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
├── README.md
└── .trae/documents/               ← PRD & 技术架构
```
