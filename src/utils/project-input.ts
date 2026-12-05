import { isLink, isText } from '../lib/http';

export interface ProjectInput {
  title: string;
  description: string;
  url: string | null;
  github: string | null;
  visible: boolean;
}

/** Validate a project sent by the admin dialog. Returns the clean project, or the message to show. */
export function parseProject(b: Record<string, unknown>): ProjectInput | string {
  if (!isText(b.title, 200)) return 'title is required (up to 200 characters).';
  if (!isText(b.description, 1000)) return 'description is required (up to 1,000 characters).';
  if (!isLink(b.url) || !isLink(b.github)) return 'Links must start with https:// or /.';
  if (b.visible != null && typeof b.visible !== 'boolean') return 'visible must be true or false.';
  return {
    title: b.title.trim(),
    description: b.description.trim(),
    url: b.url || null,
    github: b.github || null,
    visible: b.visible ?? true,
  };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isUuid = (v: unknown): v is string => typeof v === 'string' && UUID.test(v);

/** A new order: distinct project ids. Whether they're exactly the stored set is checked in the database. */
export const isIdOrder = (v: unknown): v is string[] =>
  Array.isArray(v) && v.length <= 1000 && v.every(isUuid) && new Set(v).size === v.length;
