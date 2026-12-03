export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../../lib/db';

export const GET: APIRoute = async ({ params }) => {
  const { slug } = params;
  const result = await sql`SELECT * FROM posts WHERE slug = ${slug} AND draft = false`;

  if (result.length === 0) {
    return new Response(JSON.stringify({ error: 'Post not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  return new Response(JSON.stringify({ success: true, data: result[0] }), {
    headers: { 'Content-Type': 'application/json' },
  });
};

export const PUT: APIRoute = async ({ request, params }) => {
  try {
    const { slug } = params;
    const body = await request.json();
    const {
      title,
      description,
      body: postBody,
      publishDate,
      updatedDate,
      tags,
      coverImage,
      draft,
    } = body;

    const result = await sql`
      UPDATE posts
      SET title = ${title ?? null},
          description = ${description ?? null},
          body = ${postBody ?? null},
          publish_date = ${publishDate ?? null},
          updated_date = ${updatedDate ?? null},
          tags = ${tags ?? null},
          cover_image = ${coverImage ?? null},
          draft = ${draft ?? false}
      WHERE slug = ${slug}
      RETURNING *
    `;

    if (result.length === 0) {
      return new Response(JSON.stringify({ error: 'Post not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, data: result[0] }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: 'Failed to update post', details: error?.message }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
};

export const DELETE: APIRoute = async ({ params }) => {
  try {
    const { slug } = params;
    const result = await sql`DELETE FROM posts WHERE slug = ${slug}`;

    if (result.length === 0) {
      return new Response(JSON.stringify({ error: 'Post not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, data: { slug } }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to delete post' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
