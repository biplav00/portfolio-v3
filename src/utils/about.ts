import { sql } from '../lib/db';

export interface Role {
  company: string;
  title: string;
  dates: string;
  description: string;
}
export interface SkillGroup {
  category: string;
  items: string[];
}
export interface About {
  name: string;
  role: string;
  location: string;
  bio: string;
  experience: Role[];
  skills: SkillGroup[];
  links: Link[];
}
export interface Link {
  label: string;
  url: string;
}
export interface Project {
  id: string;
  title: string;
  description: string;
  url: string | null;
  github: string | null;
  visible: boolean;
  created_at: Date;
}

export async function getAbout(): Promise<About> {
  const [about] = await sql<About[]>`
    SELECT name, role, location, bio, experience, skills, links FROM about WHERE id = 1
  `;
  if (!about) throw new Error('Missing about row (id = 1): run the migrations');
  return about;
}

/** Every project in the admin's order; the home page passes visibleOnly. */
export async function getProjects(visibleOnly = false): Promise<Project[]> {
  return sql<Project[]>`
    SELECT id, title, description, url, github, visible, created_at FROM projects
    ${visibleOnly ? sql`WHERE visible` : sql``}
    ORDER BY position, created_at DESC
  `;
}

/** Blank-line-separated paragraphs. */
export const paragraphs = (text: string) =>
  text
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

/** Non-empty lines: one line reads as a sentence, several become bullets. */
export const lines = (text: string) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
