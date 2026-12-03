export const prerender = false;

import { getSecret } from 'astro:env/server';
import type { APIRoute } from 'astro';
import { makeSession, SESSION_COOKIE, SESSION_TTL_S, STATE_COOKIE } from '../../../lib/auth';

const deny = (msg: string, status = 403) => new Response(msg, { status });

export const GET: APIRoute = async ({ url, cookies, redirect }) => {
  const clientId = getSecret('GITHUB_CLIENT_ID');
  const clientSecret = getSecret('GITHUB_CLIENT_SECRET');
  const sessionSecret = getSecret('SESSION_SECRET');
  const adminId = getSecret('ADMIN_GITHUB_ID');
  if (!clientId || !clientSecret || !sessionSecret || !adminId) {
    return deny('GitHub auth is not configured', 500);
  }

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const expected = cookies.get(STATE_COOKIE)?.value;
  cookies.delete(STATE_COOKIE, { path: '/api/auth' });
  if (!code || !state || !expected || state !== expected) return deny('Invalid OAuth state', 400);

  try {
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        code,
        redirect_uri: `${url.origin}/api/auth/callback`,
      }),
    });
    const { access_token } = await tokenRes.json();
    if (!access_token) return deny('GitHub login failed', 401);

    const userRes = await fetch('https://api.github.com/user', {
      headers: {
        Authorization: `Bearer ${access_token}`,
        Accept: 'application/vnd.github+json',
        'User-Agent': 'portfolio-admin',
      },
    });
    const user = await userRes.json();
    // Match the numeric id: usernames can be renamed and re-registered by someone else.
    if (!userRes.ok || String(user.id) !== adminId.trim()) return deny('Not authorized');
  } catch {
    return deny('GitHub login failed', 502);
  }

  cookies.set(SESSION_COOKIE, makeSession(sessionSecret), {
    httpOnly: true,
    secure: url.protocol === 'https:',
    // Lax: blocks cross-site POST/PUT/DELETE while letting the redirect below land logged in.
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_TTL_S,
  });
  return redirect('/admin');
};
