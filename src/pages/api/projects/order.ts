export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../../lib/db';
import { fail, json, readBody } from '../../../lib/http';
import { isIdOrder } from '../../../utils/project-input';

const STALE = 'The project list changed in another tab. Reload the page and try again.';

export const PUT: APIRoute = async ({ request }) => {
  const b = await readBody(request);
  if (!b || !isIdOrder(b.ids)) return fail('Send the new order as { "ids": [...] }.');
  const ids = b.ids;

  try {
    const saved = await sql.begin(async (tx) => {
      // lock the rows so the set can't change between the check and the update
      const rows = await tx<{ id: string }[]>`SELECT id FROM projects FOR UPDATE`;
      if (rows.length !== ids.length || rows.some((r) => !ids.includes(r.id))) return false;
      await tx`
        UPDATE projects SET position = o.n
        FROM unnest(${ids}::uuid[]) WITH ORDINALITY AS o(id, n)
        WHERE projects.id = o.id
      `;
      return true;
    });
    return saved ? json({ ok: true }) : fail(STALE, 409);
  } catch {
    return fail('Saving the order failed on the server. Try again.', 500);
  }
};
