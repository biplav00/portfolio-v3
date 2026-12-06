export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../lib/db';
import { fail, json } from '../../lib/http';
import { checkResume, MAX_RESUME_BYTES, safeFilename } from '../../utils/resume';

/** Upload a PDF as FormData "file". The first one goes live by itself. */
export const POST: APIRoute = async ({ request }) => {
  if (Number(request.headers.get('content-length') ?? 0) > MAX_RESUME_BYTES + 64_000)
    return fail('The file is over 4 MB.', 413);
  let file: FormDataEntryValue | null;
  try {
    file = (await request.formData()).get('file');
  } catch {
    return fail('Send the PDF as a form upload.');
  }
  if (!(file instanceof File)) return fail('Pick a PDF to upload.');
  const bytes = new Uint8Array(await file.arrayBuffer());
  const refused = checkResume(bytes);
  if (refused) return fail(refused);

  try {
    const [r] = await sql`
      INSERT INTO resumes (filename, size, data, live)
      VALUES (${safeFilename(file.name)}, ${bytes.length}, ${bytes}, NOT EXISTS (SELECT 1 FROM resumes WHERE live))
      RETURNING id, live
    `;
    return json({ ok: true, id: r.id, live: r.live }, 201);
  } catch {
    return fail('Uploading failed on the server. Try again.', 500);
  }
};
