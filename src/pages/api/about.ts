export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../lib/db';
import { fail, isText, isTextList, json, readBody } from '../../lib/http';

const isRole = (r: any) =>
  r &&
  isText(r.company) &&
  isText(r.title) &&
  typeof r.dates === 'string' &&
  typeof r.description === 'string';
const isGroup = (g: any) => g && isText(g.category) && isTextList(g.items);

export const PUT: APIRoute = async ({ request }) => {
  const b = await readBody(request);
  if (!b) return fail('Send the about fields as JSON.');
  for (const k of ['name', 'role', 'location', 'bio'] as const) {
    if (!isText(b[k])) return fail(`${k} is required.`);
  }
  if (!Array.isArray(b.experience) || !b.experience.every(isRole)) {
    return fail('Each role needs a company and a title.');
  }
  if (!Array.isArray(b.skills) || !b.skills.every(isGroup)) {
    return fail('Each tools group needs a name.');
  }

  const experience = b.experience.map((r: any) => ({
    company: r.company.trim(),
    title: r.title.trim(),
    dates: r.dates.trim(),
    description: r.description.trim(),
  }));
  const skills = b.skills.map((g: any) => ({
    category: g.category.trim(),
    items: g.items.map((i: string) => i.trim()).filter(Boolean),
  }));

  try {
    const result = await sql`
      UPDATE about
      SET name = ${(b.name as string).trim()},
          role = ${(b.role as string).trim()},
          location = ${(b.location as string).trim()},
          bio = ${(b.bio as string).trim()},
          experience = ${sql.json(experience)},
          skills = ${sql.json(skills)},
          updated_at = NOW()
      WHERE id = 1
    `;
    if (result.count === 0) return fail('The about row is missing: run the migrations.', 404);
    return json({ ok: true });
  } catch {
    return fail('Saving failed on the server. Try again.', 500);
  }
};
