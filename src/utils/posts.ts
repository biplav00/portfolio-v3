import { sql } from '../lib/db';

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
