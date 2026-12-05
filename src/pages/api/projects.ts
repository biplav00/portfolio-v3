export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../lib/db';
import { fail, json, readBody } from '../../lib/http';
import { parseProject } from '../../utils/project-input';

export const POST: APIRoute = async ({ request }) => {
  const b = await readBody(request);
  if (!b) return fail('Send the project as JSON.');
  const p = parseProject(b);
  if (typeof p === 'string') return fail(p);

  try {
    // a new project goes to the top of the list
    const [project] = await sql`
      INSERT INTO projects (title, description, url, github, visible, position)
      VALUES (${p.title}, ${p.description}, ${p.url}, ${p.github}, ${p.visible},
              (SELECT COALESCE(MIN(position), 1) - 1 FROM projects))
      RETURNING id
    `;
    return json({ ok: true, id: project.id }, 201);
  } catch {
    return fail('Adding the project failed on the server. Try again.', 500);
  }
};
