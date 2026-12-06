export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../lib/db';
import { fail, json, readBody } from '../../lib/http';
import { parseLinks } from '../../utils/links';

/** Replace the home page's links with { links: [{ label, url }] }, in order. */
export const PUT: APIRoute = async ({ request }) => {
  const b = await readBody(request);
  if (!b) return fail('Send the links as JSON.');
  const links = parseLinks(b.links);
  if (typeof links === 'string') return fail(links);
  try {
    const result =
      await sql`UPDATE about SET links = ${sql.json(links)}, updated_at = NOW() WHERE id = 1`;
    if (result.count === 0) return fail('The about row is missing: run the migrations.', 404);
    return json({ ok: true });
  } catch {
    return fail('Saving failed on the server. Try again.', 500);
  }
};
