export const prerender = false;

import { getSecret } from 'astro:env/server';
import { randomBytes } from 'node:crypto';
import type { APIRoute } from 'astro';
import { STATE_COOKIE } from '../../../lib/auth';

export const GET: APIRoute = ({ url, cookies, redirect }) => {
  const clientId = getSecret('GITHUB_CLIENT_ID');
  if (!clientId) return new Response('GitHub auth is not configured', { status: 500 });

  const state = randomBytes(16).toString('hex');
  // Lax, not Strict: it must come back on the cross-site redirect from GitHub.
  cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    secure: url.protocol === 'https:',
    sameSite: 'lax',
    path: '/api/auth',
    maxAge: 600,
  });

  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: `${url.origin}/api/auth/callback`,
    state,
    allow_signup: 'false',
    // Without it GitHub re-authorises silently, so /admin right after logout logs straight back in.
    prompt: 'select_account',
  });
  return redirect(`https://github.com/login/oauth/authorize?${params}`);
};
