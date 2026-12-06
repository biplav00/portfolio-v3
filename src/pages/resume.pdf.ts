export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../lib/db';
import { pdfResponse } from '../utils/resume';

// Public: the live résumé the home page links to. Outside /api, so the middleware needs no session.
export const GET: APIRoute = async () => {
  const [r] = await sql`SELECT filename, data FROM resumes WHERE live`;
  if (!r) return new Response('No résumé yet.', { status: 404 });
  return pdfResponse(r.data, r.filename, 'inline');
};
