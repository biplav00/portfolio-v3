import { getSecret } from 'astro:env/server';
import { defineMiddleware } from 'astro:middleware';
import { isAllowedOrigin, isPublicRoute, isValidSession, SESSION_COOKIE } from './lib/auth';

// Public pages query Postgres on every request; letting Vercel's CDN hold them for a minute
// means a flood of visits reaches the database about once a minute per region, not once per hit.
// Only Vercel reads this header, so browsers never keep a stale copy after an admin edit.
function cachePublic(method: string, res: Response) {
  if (
    (method === 'GET' || method === 'HEAD') &&
    res.status === 200 &&
    !res.headers.has('set-cookie') &&
    !res.headers.has('vercel-cdn-cache-control')
  ) {
    res.headers.set('Vercel-CDN-Cache-Control', 'max-age=60, stale-while-revalidate=600');
  }
  return res;
}

export const onRequest = defineMiddleware(async (ctx, next) => {
  const p = ctx.url.pathname;
  const guarded = p === '/admin' || p.startsWith('/admin/') || p.startsWith('/api/');
  if (
    p.startsWith('/api/') &&
    !isAllowedOrigin(ctx.request.method, ctx.request.headers.get('origin'), ctx.url)
  ) {
    return new Response(JSON.stringify({ error: 'Cross-site request refused' }), {
      status: 403,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  if (!guarded) return cachePublic(ctx.request.method, await next());
  if (isPublicRoute(ctx.request.method, ctx.url)) return next();

  if (isValidSession(ctx.cookies.get(SESSION_COOKIE)?.value, getSecret('SESSION_SECRET'))) {
    return next();
  }
  if (p.startsWith('/admin')) return ctx.redirect('/api/auth/login');
  return new Response(JSON.stringify({ error: 'Unauthorized' }), {
    status: 401,
    headers: { 'Content-Type': 'application/json' },
  });
});
