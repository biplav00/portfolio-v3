import { sql } from '../lib/db';

export interface Resume {
  id: string;
  filename: string;
  size: number;
  live: boolean;
  uploaded_at: Date;
}

// Vercel refuses request bodies over 4.5 MB; stay under it with room for the multipart wrapping.
export const MAX_RESUME_BYTES = 4 * 1024 * 1024;

/** Every version, newest first, without the file bytes. */
export const getResumes = () =>
  sql<
    Resume[]
  >`SELECT id, filename, size, live, uploaded_at FROM resumes ORDER BY uploaded_at DESC`;

export async function hasLiveResume() {
  const [r] = await sql`SELECT EXISTS (SELECT 1 FROM resumes WHERE live) AS live`;
  return r.live as boolean;
}

/** Why an upload is refused, or null when it's a PDF of an allowed size. */
export function checkResume(bytes: Uint8Array): string | null {
  if (bytes.length === 0) return 'The file is empty.';
  if (bytes.length > MAX_RESUME_BYTES) return 'The file is over 4 MB.';
  if (new TextDecoder().decode(bytes.subarray(0, 5)) !== '%PDF-') return "That file isn't a PDF.";
  return null;
}

/** A name safe for Content-Disposition: printable ASCII only, ending in .pdf. */
export function safeFilename(name: string) {
  const base = name
    .replace(/[^\x20-\x7e]/g, '')
    .replace(/["\\/]/g, '')
    .trim()
    .slice(0, 120);
  return /\.pdf$/i.test(base) ? base : `${base || 'resume'}.pdf`;
}

/** Serve a stored PDF. inline opens it in the browser; attachment downloads it. */
export const pdfResponse = (
  data: Uint8Array,
  filename: string,
  disposition: 'inline' | 'attachment'
) =>
  new Response(data, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `${disposition}; filename="${safeFilename(filename)}"`,
      'X-Content-Type-Options': 'nosniff',
    },
  });
