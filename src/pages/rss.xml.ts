import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_URL } from '../consts';
import { getPublishedPosts } from '../utils/posts';

export const prerender = false;

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();

  if (posts.length === 0) {
    return new Response(null, { status: 404 });
  }

  const site = context.site ?? new URL(SITE_URL);

  return rss({
    title: 'Biplav Subedi - Blogs',
    description:
      'Technical blog about QA engineering, testing best practices, and software quality',
    site,
    items: posts.map((post) => ({
      title: post.title,
      pubDate: new Date(post.publish_date),
      description: post.description,
      link: `/blog/${post.slug}/`,
    })),
  });
}
