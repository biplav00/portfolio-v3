import { getCollection } from 'astro:content';

/** Published (non-draft) posts, newest first. Single source of truth for what counts as published. */
export async function getPublishedPosts() {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf());
}
