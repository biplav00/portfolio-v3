export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../../lib/db';
import { fail, json } from '../../../lib/http';
import { isUuid } from '../../../utils/project-input';
import { pdfResponse } from '../../../utils/resume';

const notFound = () => fail('Résumé not found.', 404);

/** Download any version. */
export const GET: APIRoute = async ({ params }) => {
  if (!isUuid(params.id)) return notFound();
  const [r] = await sql`SELECT filename, data FROM resumes WHERE id = ${params.id}`;
  return r ? pdfResponse(r.data, r.filename, 'attachment') : notFound();
};

/** Make this version the live one. */
export const PUT: APIRoute = async ({ params }) => {
  if (!isUuid(params.id)) return notFound();
  try {
    const found = await sql.begin(async (tx) => {
      const [r] = await tx`SELECT 1 FROM resumes WHERE id = ${params.id} FOR UPDATE`;
      if (!r) return false;
      await tx`UPDATE resumes SET live = false WHERE live AND id <> ${params.id}`;
      await tx`UPDATE resumes SET live = true WHERE id = ${params.id}`;
      return true;
    });
    return found ? json({ ok: true }) : notFound();
  } catch {
    return fail('Making it live failed on the server. Try again.', 500);
  }
};

export const DELETE: APIRoute = async ({ params }) => {
  if (!isUuid(params.id)) return notFound();
  try {
    const result = await sql`DELETE FROM resumes WHERE id = ${params.id}`;
    return result.count === 0 ? notFound() : json({ ok: true });
  } catch {
    return fail('Deleting the résumé failed on the server. Try again.', 500);
  }
};
