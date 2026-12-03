export const prerender = false;

import type { APIRoute } from 'astro';
import { sql } from '../../../lib/db';

export const DELETE: APIRoute = async ({ params }) => {
  try {
    const { id } = params;
    const result = await sql`DELETE FROM contacts WHERE id = ${id}`;

    if (result.length === 0) {
      return new Response(JSON.stringify({ error: 'Contact not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    return new Response(JSON.stringify({ success: true, data: { id } }), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: 'Failed to delete contact' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
};
