export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../lib/db';

export const GET: APIRoute = async () => {
  const result = await sql`SELECT * FROM about WHERE id = 1`;
  if (result.length === 0) {
    return new Response(JSON.stringify({ error: 'About content not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  return new Response(JSON.stringify({ success: true, data: result[0] }), {
    headers: { 'Content-Type': 'application/json' },
  });
};

export const PUT: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { name, role, location, bio, tagline, quickStats, skills, experience, projects } = body;

    const result = await sql`
      UPDATE about
      SET name = ${name},
          role = ${role},
          location = ${location},
          bio = ${bio},
          tagline = ${tagline ?? null},
          quick_stats = ${quickStats ?? []},
          skills = ${JSON.stringify(skills ?? [])}::jsonb,
          experience = ${JSON.stringify(experience ?? [])}::jsonb,
          projects = ${JSON.stringify(projects ?? [])}::jsonb,
          updated_at = NOW()
      WHERE id = 1
      RETURNING *
    `;

    if (result.length === 0) {
      return new Response(JSON.stringify({ error: 'About content not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, data: result[0] }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: 'Failed to update about', details: error?.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
};
