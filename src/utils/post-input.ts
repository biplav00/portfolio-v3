import { isLink, isText, isTextList } from '../lib/http';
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
  if (!isText(b.title)) return 'Give the post a title.';
  if (!isSlug(b.slug))
    return 'The slug can only use lowercase letters, numbers and single hyphens.';
  if (b.description != null && typeof b.description !== 'string')
    return 'description must be text.';
  if (b.body != null && typeof b.body !== 'string') return 'body must be text.';
  if (b.tags != null && !isTextList(b.tags)) return 'tags must be a list of words.';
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
