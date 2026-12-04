/** JSON for an inline <script>: "<" escaped so the content can't close the tag. */
export const jsonForScript = (data: unknown) => JSON.stringify(data).replace(/</g, '\\u003c');

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { 'Content-Type': 'application/json' } });

export const fail = (error: string, status = 400) => json({ error }, status);

const MAX_BODY_BYTES = 1_000_000;

/** Parse a JSON request body; null when it isn't a JSON object or is over 1 MB. */
export async function readBody(request: Request): Promise<Record<string, unknown> | null> {
  try {
    if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) return null;
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return null;
    const body = JSON.parse(text);
    return body && typeof body === 'object' && !Array.isArray(body) ? body : null;
  } catch {
    return null;
  }
}

/** Non-blank text no longer than max characters. */
export const isText = (v: unknown, max = 200): v is string =>
  typeof v === 'string' && v.trim().length > 0 && v.length <= max;

/** Any text (blank allowed) no longer than max characters. */
export const isShortText = (v: unknown, max: number): v is string =>
  typeof v === 'string' && v.length <= max;

/** Empty, an http(s) URL, or a site-relative path. */
export const isLink = (v: unknown): v is string | null | undefined =>
  v == null ||
  v === '' ||
  (typeof v === 'string' && v.length <= 2048 && /^(https?:\/\/|\/(?!\/))\S*$/i.test(v));

/** A list of at most maxItems strings, each at most maxLen characters. */
export const isTextList = (v: unknown, maxItems = 50, maxLen = 60): v is string[] =>
  Array.isArray(v) &&
  v.length <= maxItems &&
  v.every((s) => typeof s === 'string' && s.length <= maxLen);

/** postgres error code for a unique constraint violation */
export const isUniqueViolation = (e: unknown) => (e as { code?: string })?.code === '23505';
