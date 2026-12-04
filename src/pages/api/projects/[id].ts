export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../../lib/db';
import { fail, json } from '../../../lib/http';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const DELETE: APIRoute = async ({ params }) => {
  if (!params.id || !UUID.test(params.id)) return fail('Project not found.', 404);
  try {
    const result = await sql`DELETE FROM projects WHERE id = ${params.id}`;
    return result.count === 0 ? fail('Project not found.', 404) : json({ ok: true });
  } catch {
    return fail('Deleting the project failed on the server. Try again.', 500);
  }
};
