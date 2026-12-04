export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../lib/db';
import { fail, isUniqueViolation, json, readBody } from '../../lib/http';
import { parsePost } from '../../utils/post-input';

export const POST: APIRoute = async ({ request }) => {
  const b = await readBody(request);
  if (!b) return fail('Send the post as JSON.');
  const p = parsePost(b);
  if (typeof p === 'string') return fail(p);

  try {
    await sql`
      INSERT INTO posts (slug, title, description, body, tags, cover_image, draft, publish_date)
      VALUES (${p.slug}, ${p.title}, ${p.description}, ${p.body}, ${p.tags}, ${p.coverImage}, ${p.draft}, NOW())
    `;
    return json({ ok: true, slug: p.slug }, 201);
  } catch (e) {
    if (isUniqueViolation(e))
      return fail(`There's already a post at /blog/${p.slug}. Change the slug.`, 409);
    return fail('Saving failed on the server. Try again.', 500);
  }
};
