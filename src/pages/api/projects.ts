export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../lib/db';

export const GET: APIRoute = async () => {
  const result = await sql`SELECT * FROM projects ORDER BY featured DESC, created_at DESC`;
  return new Response(JSON.stringify({ success: true, data: result }), {
    headers: { 'Content-Type': 'application/json' },
  });
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const { title, description, tags, url, github, featured } = body;

    if (!title || !description) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const result = await sql`
      INSERT INTO projects (title, description, tags, url, github, featured)
      VALUES (${title}, ${description}, ${tags ?? null}, ${url ?? null}, ${github ?? null}, ${featured ?? false})
      RETURNING *
    `;

    return new Response(JSON.stringify({ success: true, data: result[0] }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: 'Failed to create project', details: error?.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
};
