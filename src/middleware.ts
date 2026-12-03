import { getSecret } from 'astro:env/server';
import { defineMiddleware } from 'astro:middleware';
import { isPublicRoute, isValidSession, SESSION_COOKIE } from './lib/auth';

export const onRequest = defineMiddleware((ctx, next) => {
  const p = ctx.url.pathname;
  const guarded = p === '/admin' || p.startsWith('/admin/') || p.startsWith('/api/');
  if (!guarded || isPublicRoute(ctx.request.method, ctx.url)) return next();

  if (isValidSession(ctx.cookies.get(SESSION_COOKIE)?.value, getSecret('SESSION_SECRET'))) {
    return next();
  }
  if (p.startsWith('/admin')) return ctx.redirect('/api/auth/login');
  return new Response(JSON.stringify({ error: 'Unauthorized' }), {
    status: 401,
    headers: { 'Content-Type': 'application/json' },
  });
});
