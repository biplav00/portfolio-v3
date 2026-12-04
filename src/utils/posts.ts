import { sql } from '../lib/db';

export interface Post {
  id: string;
  slug: string;
  title: string;
  description: string;
  /** markdown */
  body: string;
  publish_date: Date;
  updated_date: Date | null;
  tags: string[];
  cover_image: string | null;
  draft: boolean;
  created_at: Date;
}

export async function getPublishedPosts(limit?: number): Promise<Post[]> {
  return limit
    ? sql<Post[]>`SELECT * FROM posts WHERE draft = false ORDER BY publish_date DESC LIMIT ${limit}`
    : sql<Post[]>`SELECT * FROM posts WHERE draft = false ORDER BY publish_date DESC`;
}

export async function hasPublishedPosts(): Promise<boolean> {
  const [row] = await sql`SELECT EXISTS (SELECT 1 FROM posts WHERE draft = false) AS any`;
  return row.any;
}

export async function getPostBySlug(slug: string): Promise<Post | null> {
  const result = await sql<Post[]>`
    SELECT * FROM posts WHERE slug = ${slug} AND draft = false LIMIT 1
  `;
  return result[0] || null;
}

/** Admin: every post, drafts first, then newest. */
export async function getAllPosts(): Promise<Post[]> {
  return sql<Post[]>`SELECT * FROM posts ORDER BY draft DESC, publish_date DESC`;
}

/** Admin: any post, draft or not. */
export async function getAnyPost(slug: string): Promise<Post | null> {
  const result = await sql<Post[]>`SELECT * FROM posts WHERE slug = ${slug} LIMIT 1`;
  return result[0] || null;
}
