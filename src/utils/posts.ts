import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import postgres from 'postgres';

// Load .env
try {
  const envContent = readFileSync(join(process.cwd(), '.env'), 'utf-8');
  envContent
    .trim()
    .split('\n')
    .forEach((line) => {
      const eqIndex = line.indexOf('=');
      if (eqIndex > 0) {
        const key = line.slice(0, eqIndex).trim();
        const val = line
          .slice(eqIndex + 1)
          .trim()
          .replace(/^["']|["']$/g, '');
        if (key && !process.env[key]) process.env[key] = val;
      }
    });
} catch {}

const sql = postgres(process.env.POSTGRES_URL || process.env.VERCEL_POSTGRES_URL || '');

export interface Post {
  id: string;
  slug: string;
  title: string;
  description: string;
  body: string;
  publish_date: Date;
  updated_date: Date | null;
  tags: string[];
  cover_image: string | null;
  draft: boolean;
  created_at: Date;
}

export async function getPublishedPosts(): Promise<Post[]> {
  const posts = await sql<Post[]>`
    SELECT * FROM posts WHERE draft = false ORDER BY publish_date DESC
  `;
  return posts;
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const result = await sql<Post[]>`
    SELECT * FROM posts WHERE slug = ${slug} AND draft = false LIMIT 1
  `;
  return result[0] || null;
}
