/** JSON for an inline <script>: "<" escaped so the content can't close the tag. */
export const jsonForScript = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

export const fail = (error: string, status = 400) => json({ error }, status);

/** Parse a JSON request body; null when it isn't a JSON object. */
export async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

export const isText = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

/** Empty, an http(s) URL, or a site-relative path. */
export const isLink = (v: unknown): v is string | null | undefined =>
  v == null || v === '' || (typeof v === 'string' && /^(https?:\/\/|\/(?!\/))\S*$/i.test(v));

export const isTextList = (v: unknown): v is string[] =>
  Array.isArray(v) && v.every((s) => typeof s === 'string');

/** postgres error code for a unique constraint violation */
export const isUniqueViolation = (e: unknown) => (e as { code?: string })?.code === '23505';
