export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../lib/db';
import { fail, isLink, isText, json, readBody } from '../../lib/http';

export const POST: APIRoute = async ({ request }) => {
  const b = await readBody(request);
  if (!b) return fail('Send the project as JSON.');
  if (!isText(b.title, 200)) return fail('title is required (up to 200 characters).');
  if (!isText(b.description, 1000))
    return fail('description is required (up to 1,000 characters).');
  if (!isLink(b.url) || !isLink(b.github)) return fail('Links must start with https:// or /.');

  try {
    const [project] = await sql`
      INSERT INTO projects (title, description, url, github)
      VALUES (${b.title.trim()}, ${b.description.trim()}, ${b.url || null}, ${b.github || null})
      RETURNING id
    `;
    return json({ ok: true, id: project.id }, 201);
  } catch {
    return fail('Adding the project failed on the server. Try again.', 500);
  }
};
