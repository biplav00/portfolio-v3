export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../../lib/db';
import { fail, isUniqueViolation, json, readBody } from '../../../lib/http';
import { parsePost } from '../../../utils/post-input';

export const PUT: APIRoute = async ({ request, params }) => {
  const b = await readBody(request);
  if (!b) return fail('Send the post as JSON.');
  const p = parsePost(b);
  if (typeof p === 'string') return fail(p);

  try {
    // SET expressions read the row's old values: publish_date is stamped when a draft goes live,
    // updated_date whenever a post that was already live is saved live again.
    const result = await sql`
      UPDATE posts
      SET slug = ${p.slug},
          title = ${p.title},
          description = ${p.description},
          body = ${p.body},
          tags = ${p.tags},
          cover_image = ${p.coverImage},
          publish_date = CASE WHEN draft AND NOT ${p.draft} THEN NOW() ELSE publish_date END,
          updated_date = CASE WHEN NOT draft AND NOT ${p.draft} THEN NOW() ELSE updated_date END,
          draft = ${p.draft}
      WHERE slug = ${params.slug ?? ''}
    `;
    if (result.count === 0) return fail('Post not found.', 404);
    return json({ ok: true, slug: p.slug });
  } catch (e) {
    if (isUniqueViolation(e))
      return fail(`There's already a post at /blog/${p.slug}. Change the slug.`, 409);
    return fail('Saving failed on the server. Try again.', 500);
  }
};

export const DELETE: APIRoute = async ({ params }) => {
  try {
    const result = await sql`DELETE FROM posts WHERE slug = ${params.slug ?? ''}`;
    return result.count === 0 ? fail('Post not found.', 404) : json({ ok: true });
  } catch {
    return fail('Deleting the post failed on the server. Try again.', 500);
  }
};
