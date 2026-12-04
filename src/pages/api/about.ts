export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../lib/db';
import { fail, isShortText, isText, isTextList, json, readBody } from '../../lib/http';

const isRole = (r: any) =>
  r &&
  isText(r.company, 120) &&
  isText(r.title, 120) &&
  isShortText(r.dates, 60) &&
  isShortText(r.description, 2000);
const isGroup = (g: any) => g && isText(g.category, 60) && isTextList(g.items, 50, 60);

export const PUT: APIRoute = async ({ request }) => {
  const b = await readBody(request);
  if (!b) return fail('Send the about fields as JSON.');
  for (const k of ['name', 'role', 'location'] as const) {
    if (!isText(b[k], 100)) return fail(`${k} is required (up to 100 characters).`);
  }
  if (!isText(b.bio, 5000)) return fail('bio is required (up to 5,000 characters).');
  if (!Array.isArray(b.experience) || b.experience.length > 30 || !b.experience.every(isRole)) {
    return fail('Each role needs a company and a title (up to 30 roles).');
  }
  if (!Array.isArray(b.skills) || b.skills.length > 30 || !b.skills.every(isGroup)) {
    return fail('Each tools group needs a name (up to 30 groups of 50 tools).');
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
