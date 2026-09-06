export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../lib/db';

export const GET: APIRoute = async ({ url }) => {
  const includeDrafts = url.searchParams.get('includeDrafts') === 'true';
  const result = includeDrafts
    ? await sql`SELECT * FROM posts ORDER BY publish_date DESC`
    : await sql`SELECT * FROM posts WHERE draft = false ORDER BY publish_date DESC`;

  return new Response(JSON.stringify({ success: true, data: result }), {
    headers: { 'Content-Type': 'application/json' },
  });
};

export const POST: APIRoute = async ({ request }) => {
  try {
    const body = await request.json();
    const {
      slug,
      title,
      description,
      body: postBody,
      publishDate,
      updatedDate,
      tags,
      coverImage,
      draft,
    } = body;

    if (!slug || !title || !description || !postBody) {
      return new Response(JSON.stringify({ error: 'Missing required fields' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const result = await sql`
      INSERT INTO posts (slug, title, description, body, publish_date, updated_date, tags, cover_image, draft)
      VALUES (${slug}, ${title}, ${description}, ${postBody}, ${publishDate || new Date().toISOString()}, ${updatedDate || null}, ${tags ?? []}, ${coverImage ?? null}, ${draft ?? false})
      RETURNING *
    `;

    return new Response(JSON.stringify({ success: true, data: result[0] }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    if (error.message?.includes('unique')) {
      return new Response(JSON.stringify({ error: 'A post with this slug already exists' }), {
        status: 409,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    return new Response(
      JSON.stringify({ error: 'Failed to create post', details: error?.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
};
