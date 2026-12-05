export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../../lib/db';
import { fail, json, readBody } from '../../../lib/http';
import { isUuid, parseProject } from '../../../utils/project-input';

export const PUT: APIRoute = async ({ params, request }) => {
  if (!isUuid(params.id)) return fail('Project not found.', 404);
  const b = await readBody(request);
  if (!b) return fail('Send the project as JSON.');
  const p = parseProject(b);
  if (typeof p === 'string') return fail(p);

  try {
    const result = await sql`
      UPDATE projects
      SET title = ${p.title}, description = ${p.description}, url = ${p.url},
          github = ${p.github}, visible = ${p.visible}
      WHERE id = ${params.id}
    `;
    return result.count === 0 ? fail('Project not found.', 404) : json({ ok: true });
  } catch {
    return fail('Saving the project failed on the server. Try again.', 500);
  }
};

export const DELETE: APIRoute = async ({ params }) => {
  if (!isUuid(params.id)) return fail('Project not found.', 404);
  try {
    const result = await sql`DELETE FROM projects WHERE id = ${params.id}`;
    return result.count === 0 ? fail('Project not found.', 404) : json({ ok: true });
  } catch {
    return fail('Deleting the project failed on the server. Try again.', 500);
  }
};
