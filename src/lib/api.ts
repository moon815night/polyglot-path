/**
 * Lightweight API client with JWT.
 * When running in static mode (e.g. GitHub Pages) the request is fulfilled
 * by the embedded localStorage-backed `staticApi`.
 */
import type { ApiResponse } from '../../api/types';
import { staticApi } from './staticApi';

const TOKEN_KEY = 'pp_token';

// When true we never hit the network and use staticApi.
const STATIC_MODE = (import.meta.env.VITE_STATIC_ONLY ?? 'true') === 'true';

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string | null) {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
}

type HandlerCtx = { method: string; url: string; path: string; params: RegExpMatchArray; body: unknown };

const handlers: Array<{ method: string; pattern: RegExp; fn: (ctx: HandlerCtx) => unknown }> = [
  // Auth
  {
    method: 'POST', pattern: /^\/api\/auth\/register$/,
    fn: ({ body }) => staticApi.register(body as Parameters<typeof staticApi.register>[0]),
  },
  {
    method: 'POST', pattern: /^\/api\/auth\/login$/,
    fn: ({ body }) => staticApi.login(body as Parameters<typeof staticApi.login>[0]),
  },
  { method: 'POST', pattern: /^\/api\/auth\/logout$/, fn: () => null },
  {
    method: 'GET', pattern: /^\/api\/auth\/me$/,
    fn: () => staticApi.me(getToken()),
  },

  // Courses
  { method: 'GET', pattern: /^\/api\/courses$/, fn: () => staticApi.courses() },
  { method: 'GET', pattern: /^\/api\/courses\/(.+)$/, fn: ({ params }) => staticApi.course(params[1]!) },

  // Learn
  { method: 'GET', pattern: /^\/api\/learn\/words$/, fn: () => staticApi.learnWords() },
  { method: 'GET', pattern: /^\/api\/learn\/grammar$/, fn: () => staticApi.learnGrammar() },
  { method: 'GET', pattern: /^\/api\/learn\/listening$/, fn: () => staticApi.learnListening() },
  { method: 'GET', pattern: /^\/api\/learn\/speaking$/, fn: () => staticApi.learnSpeaking() },

  // Progress
  {
    method: 'POST', pattern: /^\/api\/progress$/,
    fn: ({ body }) => staticApi.submitProgress(body as Parameters<typeof staticApi.submitProgress>[0]),
  },
  {
    method: 'GET', pattern: /^\/api\/progress$/,
    fn: () => {
      const t = getToken();
      if (!t) throw new Error('Not authenticated');
      const user = t === 'demo' ? staticApi.me('demo') : staticApi.me('user');
      return staticApi.progress(user);
    },
  },
  {
    method: 'GET', pattern: /^\/api\/progress\/recommend\/all$/,
    fn: () => {
      const t = getToken();
      const user = t === 'demo' ? staticApi.me('demo') : staticApi.me('user');
      return staticApi.recommend(user);
    },
  },
  {
    method: 'GET', pattern: /^\/api\/progress\/achievements\/all$/,
    fn: () => {
      const t = getToken();
      const user = t === 'demo' ? staticApi.me('demo') : staticApi.me('user');
      return staticApi.achievements(user);
    },
  },

  // Community
  {
    method: 'GET', pattern: /^\/api\/community\/posts$/,
    fn: () => {
      const t = getToken();
      const user = t === 'demo' ? staticApi.me('demo') : staticApi.me('user');
      return staticApi.posts(user.id);
    },
  },
  {
    method: 'POST', pattern: /^\/api\/community\/posts$/,
    fn: ({ body }) => {
      const t = getToken();
      const user = t === 'demo' ? staticApi.me('demo') : staticApi.me('user');
      const payload = body as { title: string; content: string; tag: string };
      return staticApi.createPost({
        authorId: user.id,
        authorName: user.nickname,
        authorColor: user.avatarColor,
        ...payload,
      });
    },
  },
  {
    method: 'POST', pattern: /^\/api\/community\/posts\/(.+)\/like$/,
    fn: ({ params }) => staticApi.toggleLike(params[1]!),
  },
];

async function callStatic<T>(method: string, url: string, body: unknown): Promise<T> {
  const path = url.split('?')[0]!;
  for (const route of handlers) {
    if (route.method !== method) continue;
    const params = path.match(route.pattern);
    if (params) {
      const data = route.fn({ method, url, path, params, body });
      return data as T;
    }
  }
  throw new Error(`Static route not found: ${method} ${path}`);
}

async function request<T>(method: string, url: string, body?: unknown): Promise<T> {
  if (STATIC_MODE) {
    return callStatic<T>(method, url, body);
  }
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(url, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try {
      const data = (await res.json()) as { message?: string };
      if (data?.message) msg = data.message;
    } catch {
      // ignore
    }
    throw new Error(msg);
  }
  const data = (await res.json()) as ApiResponse<T>;
  return data.data;
}

export const api = {
  get: <T>(url: string) => request<T>('GET', url),
  post: <T>(url: string, body?: unknown) => request<T>('POST', url, body),
};
