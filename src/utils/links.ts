import type { Link } from './about';

const MAX_LINKS = 20;
const isUrl = (u: string) =>
  /^https:\/\/[^\s/]+\.\S+$/i.test(u) || /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(u);

/** Validate the links sent by /admin/links. Returns the clean list, or the message to show. */
export function parseLinks(v: unknown): Link[] | string {
  if (!Array.isArray(v) || v.length > MAX_LINKS) return `Send up to ${MAX_LINKS} links.`;
  const out: Link[] = [];
  for (const [i, l] of v.entries()) {
    const label = typeof l?.label === 'string' ? l.label.trim() : '';
    const url = typeof l?.url === 'string' ? l.url.trim() : '';
    const name = label || `Link ${i + 1}`;
    if (!label || label.length > 40) return `${name} needs a label of up to 40 characters.`;
    if (url.length > 2048 || !isUrl(url))
      return `${name}'s URL must start with https:// or mailto:.`;
    out.push({ label, url });
  }
  return out;
}

/** The address in the first mailto: link, for "Say hello" and JSON-LD. */
export const emailOf = (links: Link[]) => links.find((l) => /^mailto:/i.test(l.url))?.url.slice(7);
