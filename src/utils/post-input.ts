import { isLink, isShortText, isText, isTextList } from '../lib/http';
import { isSlug } from './slug';

export interface PostInput {
  slug: string;
  title: string;
  description: string;
  body: string;
  tags: string[];
  coverImage: string | null;
  draft: boolean;
}

/** Validate a post sent by the editor. Returns the clean post, or the message to show. */
export function parsePost(b: Record<string, unknown>): PostInput | string {
  if (!isText(b.title, 200)) return 'Give the post a title (up to 200 characters).';
  if (!isSlug(b.slug))
    return 'The slug can only use lowercase letters, numbers and single hyphens.';
  if (b.description != null && !isShortText(b.description, 300))
    return 'Keep the description to 300 characters.';
  if (b.body != null && !isShortText(b.body, 100_000))
    return 'The post is over 100,000 characters.';
  if (b.tags != null && !isTextList(b.tags, 20, 40))
    return 'Use up to 20 tags of up to 40 characters.';
  if (!isLink(b.coverImage)) return 'The cover image must be a link starting with https:// or /.';
  if (typeof b.draft !== 'boolean') return 'Say whether the post is a draft.';

  const description = ((b.description as string) ?? '').trim();
  if (!b.draft && !description) return 'Add a description before publishing.';
  return {
    slug: b.slug,
    title: b.title.trim(),
    description,
    body: (b.body as string) ?? '',
    tags: ((b.tags as string[]) ?? []).map((t) => t.trim().toLowerCase()).filter(Boolean),
    coverImage: (b.coverImage as string) || null,
    draft: b.draft,
  };
}
