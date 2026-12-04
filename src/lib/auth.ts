import { createHmac, timingSafeEqual } from 'node:crypto';

export const SESSION_COOKIE = 'admin_session';
export const STATE_COOKIE = 'oauth_state';
export const SESSION_TTL_S = 60 * 60 * 24 * 7;

const sign = (payload: string, secret: string) =>
  createHmac('sha256', secret).update(payload).digest('hex');

// Cookie value: "<expiry ms>.<hmac(expiry)>". Rotating SESSION_SECRET logs every session out.
export function makeSession(secret: string, now = Date.now()) {
  const exp = String(now + SESSION_TTL_S * 1000);
  return `${exp}.${sign(exp, secret)}`;
}

export function isValidSession(
  cookie: string | undefined,
  secret: string | undefined,
  now = Date.now()
) {
  if (!cookie || !secret) return false;
  const [exp, sig] = cookie.split('.');
  if (!exp || !sig) return false;
  const good = sign(exp, secret);
  return (
    sig.length === good.length &&
    timingSafeEqual(Buffer.from(sig), Buffer.from(good)) &&
    Number(exp) > now
  );
}

// Routes anyone may call; everything else under /api and /admin needs a session.
// The public pages read Postgres directly, so the API is admin-only apart from sign-in.
export function isPublicRoute(_method: string, url: URL) {
  return url.pathname.startsWith('/api/auth/');
}

// API writes must come from this site's own pages. Browsers always send Origin on
// POST/PUT/DELETE, so a missing or foreign Origin means a cross-site or scripted request.
export function isAllowedOrigin(method: string, origin: string | null, url: URL) {
  if (method === 'GET' || method === 'HEAD' || method === 'OPTIONS') return true;
  return origin === url.origin;
}
