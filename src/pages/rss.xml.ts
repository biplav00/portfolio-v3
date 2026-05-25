import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { SITE_URL } from '../consts';
import { getPublishedPosts } from '../utils/posts';

export async function GET(context: APIContext) {
  const posts = await getPublishedPosts();

  const site = context.site ?? new URL(SITE_URL);

  return rss({
    title: 'Biplav Subedi - Blogs',
    description:
      'Technical blog about QA engineering, testing best practices, and software quality',
    site,
    items: posts.map((post) => ({
      title: post.data.title,
      pubDate: post.data.publishDate,
      description: post.data.description,
      link: `/blog/${post.id}/`,
    })),
  });
}
